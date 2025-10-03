-- Full-text search configuration for Scooter Diagnosis System
-- This migration sets up PostgreSQL full-text search capabilities

-- Create full-text search index for symptoms
CREATE INDEX idx_symptoms_search ON symptoms USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Create full-text search index for symptom phrases
CREATE INDEX idx_symptom_phrases_search ON symptom_phrases USING gin(to_tsvector('english', phrase));

-- Create full-text search index for causes
CREATE INDEX idx_causes_search ON causes USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Create full-text search index for questions
CREATE INDEX idx_questions_search ON questions USING gin(to_tsvector('english', text));

-- Create full-text search index for resolutions
CREATE INDEX idx_resolutions_search ON resolutions USING gin(to_tsvector('english', title || ' ' || steps));

-- Create full-text search index for parts
CREATE INDEX idx_parts_search ON parts USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Create function for fuzzy symptom search
CREATE OR REPLACE FUNCTION search_symptoms_fuzzy(
    search_query TEXT,
    search_language VARCHAR(10) DEFAULT 'en',
    result_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
    symptom_id UUID,
    name VARCHAR(255),
    score REAL,
    matched_phrase TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH phrase_matches AS (
        SELECT 
            sp.symptom_id,
            sp.phrase,
            similarity(sp.phrase, search_query) as sim_score
        FROM symptom_phrases sp
        WHERE sp.language = search_language
        AND sp.phrase % search_query
    ),
    symptom_matches AS (
        SELECT 
            s.id as symptom_id,
            s.name,
            MAX(pm.sim_score) as max_score,
            (SELECT phrase FROM phrase_matches pm2 WHERE pm2.symptom_id = s.id ORDER BY pm2.sim_score DESC LIMIT 1) as matched_phrase
        FROM symptoms s
        LEFT JOIN phrase_matches pm ON pm.symptom_id = s.id
        WHERE s.name % search_query OR pm.symptom_id IS NOT NULL
        GROUP BY s.id, s.name
    )
    SELECT 
        sm.symptom_id,
        sm.name,
        sm.max_score as score,
        sm.matched_phrase
    FROM symptom_matches sm
    ORDER BY sm.max_score DESC
    LIMIT result_limit;
END;
$$ LANGUAGE plpgsql;

-- Create function for full-text symptom search
CREATE OR REPLACE FUNCTION search_symptoms_fulltext(
    search_query TEXT,
    search_language VARCHAR(10) DEFAULT 'en',
    result_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
    symptom_id UUID,
    name VARCHAR(255),
    score REAL,
    matched_phrase TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH phrase_matches AS (
        SELECT 
            sp.symptom_id,
            sp.phrase,
            ts_rank(to_tsvector('english', sp.phrase), plainto_tsquery('english', search_query)) as rank_score
        FROM symptom_phrases sp
        WHERE sp.language = search_language
        AND to_tsvector('english', sp.phrase) @@ plainto_tsquery('english', search_query)
    ),
    symptom_matches AS (
        SELECT 
            s.id as symptom_id,
            s.name,
            MAX(pm.rank_score) as max_score,
            (SELECT phrase FROM phrase_matches pm2 WHERE pm2.symptom_id = s.id ORDER BY pm2.rank_score DESC LIMIT 1) as matched_phrase
        FROM symptoms s
        LEFT JOIN phrase_matches pm ON pm.symptom_id = s.id
        WHERE to_tsvector('english', s.name || ' ' || COALESCE(s.description, '')) @@ plainto_tsquery('english', search_query)
        OR pm.symptom_id IS NOT NULL
        GROUP BY s.id, s.name
    )
    SELECT 
        sm.symptom_id,
        sm.name,
        sm.max_score as score,
        sm.matched_phrase
    FROM symptom_matches sm
    ORDER BY sm.max_score DESC
    LIMIT result_limit;
END;
$$ LANGUAGE plpgsql;

-- Create combined search function that tries both methods
CREATE OR REPLACE FUNCTION search_symptoms(
    search_query TEXT,
    search_language VARCHAR(10) DEFAULT 'en',
    result_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
    symptom_id UUID,
    name VARCHAR(255),
    score REAL,
    matched_phrase TEXT
) AS $$
BEGIN
    -- Try full-text search first
    RETURN QUERY
    SELECT * FROM search_symptoms_fulltext(search_query, search_language, result_limit);
    
    -- If no results, fall back to fuzzy search
    IF NOT FOUND THEN
        RETURN QUERY
        SELECT * FROM search_symptoms_fuzzy(search_query, search_language, result_limit);
    END IF;
END;
$$ LANGUAGE plpgsql;
