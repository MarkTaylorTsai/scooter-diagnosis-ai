-- Custom search functions for symptom matching
-- This migration adds the search_symptoms function that provides fuzzy matching

-- Create the search_symptoms function
CREATE OR REPLACE FUNCTION search_symptoms(
  search_query TEXT,
  search_language TEXT DEFAULT 'en',
  result_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  symptom_id UUID,
  name TEXT,
  description TEXT,
  category TEXT,
  severity INTEGER,
  confidence REAL
) AS $$
BEGIN
  RETURN QUERY
  WITH search_results AS (
    SELECT 
      s.id as symptom_id,
      s.name,
      s.description,
      s.category,
      s.severity,
      -- Calculate confidence based on multiple factors
      (
        -- Full-text search rank (0-1)
        COALESCE(ts_rank(s.search_vector, plainto_tsquery('english', search_query)), 0) * 0.4 +
        -- Phrase similarity (0-1)
        COALESCE(similarity(s.name, search_query), 0) * 0.3 +
        -- Description similarity (0-1)
        COALESCE(similarity(s.description, search_query), 0) * 0.2 +
        -- Category bonus if query matches category
        CASE 
          WHEN LOWER(s.category) = LOWER(search_query) THEN 0.1
          WHEN LOWER(s.category) LIKE '%' || LOWER(search_query) || '%' THEN 0.05
          ELSE 0
        END
      ) as confidence
    FROM symptoms s
    WHERE 
      -- Full-text search match
      s.search_vector @@ plainto_tsquery('english', search_query)
      OR
      -- Phrase similarity match (threshold 0.3)
      similarity(s.name, search_query) > 0.3
      OR
      -- Description similarity match (threshold 0.2)
      similarity(s.description, search_query) > 0.2
      OR
      -- Category match
      LOWER(s.category) LIKE '%' || LOWER(search_query) || '%'
  )
  SELECT 
    sr.symptom_id,
    sr.name,
    sr.description,
    sr.category,
    sr.severity,
    sr.confidence
  FROM search_results sr
  WHERE sr.confidence > 0.1  -- Minimum confidence threshold
  ORDER BY sr.confidence DESC, sr.severity DESC
  LIMIT result_limit;
END;
$$ LANGUAGE plpgsql;

-- Create an enhanced search function that also searches symptom phrases
CREATE OR REPLACE FUNCTION search_symptoms_enhanced(
  search_query TEXT,
  search_language TEXT DEFAULT 'en',
  result_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  symptom_id UUID,
  name TEXT,
  description TEXT,
  category TEXT,
  severity INTEGER,
  confidence REAL
) AS $$
BEGIN
  RETURN QUERY
  WITH search_results AS (
    SELECT 
      s.id as symptom_id,
      s.name,
      s.description,
      s.category,
      s.severity,
      -- Calculate confidence with phrase matching
      GREATEST(
        -- Direct symptom search
        (
          COALESCE(ts_rank(s.search_vector, plainto_tsquery('english', search_query)), 0) * 0.4 +
          COALESCE(similarity(s.name, search_query), 0) * 0.3 +
          COALESCE(similarity(s.description, search_query), 0) * 0.2 +
          CASE 
            WHEN LOWER(s.category) = LOWER(search_query) THEN 0.1
            WHEN LOWER(s.category) LIKE '%' || LOWER(search_query) || '%' THEN 0.05
            ELSE 0
          END
        ),
        -- Phrase-based search
        (
          SELECT MAX(
            COALESCE(similarity(sp.phrase, search_query), 0) * 0.8 +
            CASE 
              WHEN LOWER(sp.phrase) = LOWER(search_query) THEN 0.2
              ELSE 0
            END
          )
          FROM symptom_phrases sp
          WHERE sp.symptom_id = s.id
            AND sp.language = search_language
        )
      ) as confidence
    FROM symptoms s
    WHERE 
      -- Full-text search match
      s.search_vector @@ plainto_tsquery('english', search_query)
      OR
      -- Phrase similarity match
      similarity(s.name, search_query) > 0.3
      OR
      -- Description similarity match
      similarity(s.description, search_query) > 0.2
      OR
      -- Category match
      LOWER(s.category) LIKE '%' || LOWER(search_query) || '%'
      OR
      -- Phrase match
      EXISTS (
        SELECT 1 FROM symptom_phrases sp
        WHERE sp.symptom_id = s.id
          AND sp.language = search_language
          AND (
            similarity(sp.phrase, search_query) > 0.3
            OR LOWER(sp.phrase) LIKE '%' || LOWER(search_query) || '%'
          )
      )
  )
  SELECT 
    sr.symptom_id,
    sr.name,
    sr.description,
    sr.category,
    sr.severity,
    sr.confidence
  FROM search_results sr
  WHERE sr.confidence > 0.1
  ORDER BY sr.confidence DESC, sr.severity DESC
  LIMIT result_limit;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get symptom statistics
CREATE OR REPLACE FUNCTION get_symptom_stats()
RETURNS TABLE (
  total_symptoms INTEGER,
  total_phrases INTEGER,
  categories JSONB,
  severity_distribution JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::INTEGER FROM symptoms) as total_symptoms,
    (SELECT COUNT(*)::INTEGER FROM symptom_phrases) as total_phrases,
    (
      SELECT jsonb_object_agg(category, count)
      FROM (
        SELECT category, COUNT(*) as count
        FROM symptoms
        GROUP BY category
      ) cat_counts
    ) as categories,
    (
      SELECT jsonb_object_agg(severity::TEXT, count)
      FROM (
        SELECT severity, COUNT(*) as count
        FROM symptoms
        GROUP BY severity
      ) sev_counts
    ) as severity_distribution;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get cause statistics
CREATE OR REPLACE FUNCTION get_cause_stats()
RETURNS TABLE (
  total_causes INTEGER,
  total_relationships INTEGER,
  categories JSONB,
  probability_distribution JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::INTEGER FROM causes) as total_causes,
    (SELECT COUNT(*)::INTEGER FROM symptom_causes) as total_relationships,
    (
      SELECT jsonb_object_agg(category, count)
      FROM (
        SELECT category, COUNT(*) as count
        FROM causes
        GROUP BY category
      ) cat_counts
    ) as categories,
    (
      SELECT jsonb_object_agg(
        CASE 
          WHEN prior_probability >= 0.8 THEN 'high'
          WHEN prior_probability >= 0.5 THEN 'medium'
          WHEN prior_probability >= 0.2 THEN 'low'
          ELSE 'very_low'
        END,
        count
      )
      FROM (
        SELECT 
          CASE 
            WHEN prior_probability >= 0.8 THEN 'high'
            WHEN prior_probability >= 0.5 THEN 'medium'
            WHEN prior_probability >= 0.2 THEN 'low'
            ELSE 'very_low'
          END,
          COUNT(*) as count
        FROM symptom_causes
        GROUP BY 
          CASE 
            WHEN prior_probability >= 0.8 THEN 'high'
            WHEN prior_probability >= 0.5 THEN 'medium'
            WHEN prior_probability >= 0.2 THEN 'low'
            ELSE 'very_low'
          END
      ) prob_counts
    ) as probability_distribution;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get diagnostic flow statistics
CREATE OR REPLACE FUNCTION get_diagnostic_stats()
RETURNS TABLE (
  total_questions INTEGER,
  total_answers INTEGER,
  total_resolutions INTEGER,
  total_parts INTEGER,
  average_questions_per_symptom REAL,
  average_answers_per_question REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::INTEGER FROM questions) as total_questions,
    (SELECT COUNT(*)::INTEGER FROM question_answers) as total_answers,
    (SELECT COUNT(*)::INTEGER FROM resolutions) as total_resolutions,
    (SELECT COUNT(*)::INTEGER FROM parts) as total_parts,
    (
      SELECT AVG(question_count)::REAL
      FROM (
        SELECT COUNT(*) as question_count
        FROM questions
        GROUP BY symptom_id
      ) q_counts
    ) as average_questions_per_symptom,
    (
      SELECT AVG(answer_count)::REAL
      FROM (
        SELECT COUNT(*) as answer_count
        FROM question_answers
        GROUP BY question_id
      ) a_counts
    ) as average_answers_per_question;
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_symptoms_search_vector ON symptoms USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_symptoms_category ON symptoms(category);
CREATE INDEX IF NOT EXISTS idx_symptoms_severity ON symptoms(severity);
CREATE INDEX IF NOT EXISTS idx_symptom_phrases_phrase ON symptom_phrases USING GIN(phrase gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_symptom_phrases_language ON symptom_phrases(language);
CREATE INDEX IF NOT EXISTS idx_symptom_phrases_symptom_id ON symptom_phrases(symptom_id);

-- Create a function to clean up old sessions
CREATE OR REPLACE FUNCTION cleanup_old_sessions()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM sessions 
  WHERE status = 'closed' 
    AND closed_at < NOW() - INTERVAL '30 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get session statistics
CREATE OR REPLACE FUNCTION get_session_stats()
RETURNS TABLE (
  total_sessions INTEGER,
  active_sessions INTEGER,
  closed_sessions INTEGER,
  average_session_duration INTERVAL,
  total_events INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::INTEGER FROM sessions) as total_sessions,
    (SELECT COUNT(*)::INTEGER FROM sessions WHERE status = 'active') as active_sessions,
    (SELECT COUNT(*)::INTEGER FROM sessions WHERE status = 'closed') as closed_sessions,
    (
      SELECT AVG(closed_at - created_at)
      FROM sessions 
      WHERE status = 'closed' AND closed_at IS NOT NULL
    ) as average_session_duration,
    (SELECT COUNT(*)::INTEGER FROM session_events) as total_events;
END;
$$ LANGUAGE plpgsql;
