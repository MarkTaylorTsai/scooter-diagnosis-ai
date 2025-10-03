-- Performance indexes for Scooter Diagnosis System
-- This migration adds indexes for frequently queried columns

-- Symptoms table indexes
CREATE INDEX idx_symptoms_name ON symptoms(name);
CREATE INDEX idx_symptoms_category ON symptoms(category);
CREATE INDEX idx_symptoms_created_at ON symptoms(created_at);

-- Symptom phrases table indexes
CREATE INDEX idx_symptom_phrases_symptom_id ON symptom_phrases(symptom_id);
CREATE INDEX idx_symptom_phrases_language ON symptom_phrases(language);
CREATE INDEX idx_symptom_phrases_phrase ON symptom_phrases USING gin(phrase gin_trgm_ops);

-- Causes table indexes
CREATE INDEX idx_causes_name ON causes(name);
CREATE INDEX idx_causes_category ON causes(category);

-- Symptom causes junction table indexes
CREATE INDEX idx_symptom_causes_symptom_id ON symptom_causes(symptom_id);
CREATE INDEX idx_symptom_causes_cause_id ON symptom_causes(cause_id);
CREATE INDEX idx_symptom_causes_prior ON symptom_causes(prior_probability DESC);

-- Questions table indexes
CREATE INDEX idx_questions_symptom_id ON questions(symptom_id);
CREATE INDEX idx_questions_order ON questions(order_priority);
CREATE INDEX idx_questions_type ON questions(type);

-- Question answers table indexes
CREATE INDEX idx_question_answers_question_id ON question_answers(question_id);
CREATE INDEX idx_question_answers_next_question ON question_answers(next_question_id);
CREATE INDEX idx_question_answers_cause ON question_answers(points_to_cause_id);

-- Resolutions table indexes
CREATE INDEX idx_resolutions_cause_id ON resolutions(cause_id);
CREATE INDEX idx_resolutions_difficulty ON resolutions(difficulty_level);

-- Parts table indexes
CREATE INDEX idx_parts_sku ON parts(sku);
CREATE INDEX idx_parts_name ON parts(name);
CREATE INDEX idx_parts_category ON parts(category);
CREATE INDEX idx_parts_vendor ON parts(vendor);

-- Cause parts junction table indexes
CREATE INDEX idx_cause_parts_cause_id ON cause_parts(cause_id);
CREATE INDEX idx_cause_parts_part_id ON cause_parts(part_id);

-- Parts price history table indexes
CREATE INDEX idx_parts_price_history_part_id ON parts_price_history(part_id);
CREATE INDEX idx_parts_price_history_valid_from ON parts_price_history(valid_from);
CREATE INDEX idx_parts_price_history_valid_to ON parts_price_history(valid_to);
CREATE INDEX idx_parts_price_history_vendor ON parts_price_history(vendor);

-- Users table indexes
CREATE INDEX idx_users_line_user_id ON users(line_user_id);
CREATE INDEX idx_users_language ON users(language);

-- Sessions table indexes
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_created_at ON sessions(created_at);
CREATE INDEX idx_sessions_closed_at ON sessions(closed_at);
CREATE INDEX idx_sessions_final_cause ON sessions(final_cause_id);

-- Session events table indexes
CREATE INDEX idx_session_events_session_id ON session_events(session_id);
CREATE INDEX idx_session_events_type ON session_events(event_type);
CREATE INDEX idx_session_events_created_at ON session_events(created_at);

-- Feedbacks table indexes
CREATE INDEX idx_feedbacks_session_id ON feedbacks(session_id);
CREATE INDEX idx_feedbacks_rating ON feedbacks(rating);
CREATE INDEX idx_feedbacks_helpful ON feedbacks(helpful);
CREATE INDEX idx_feedbacks_created_at ON feedbacks(created_at);
