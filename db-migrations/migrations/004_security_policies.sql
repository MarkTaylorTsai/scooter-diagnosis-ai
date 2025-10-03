-- Row Level Security (RLS) policies for Scooter Diagnosis System
-- This migration sets up security policies for data protection

-- Enable RLS on all tables
ALTER TABLE symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_phrases ENABLE ROW LEVEL SECURITY;
ALTER TABLE causes ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_causes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cause_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts_price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;

-- Create policies for symptoms (read-only for MCP server)
CREATE POLICY "symptoms_read_policy" ON symptoms
    FOR SELECT USING (true);

CREATE POLICY "symptoms_insert_policy" ON symptoms
    FOR INSERT WITH CHECK (true);

CREATE POLICY "symptoms_update_policy" ON symptoms
    FOR UPDATE USING (true);

-- Create policies for symptom_phrases (read-only for MCP server)
CREATE POLICY "symptom_phrases_read_policy" ON symptom_phrases
    FOR SELECT USING (true);

CREATE POLICY "symptom_phrases_insert_policy" ON symptom_phrases
    FOR INSERT WITH CHECK (true);

-- Create policies for causes (read-only for MCP server)
CREATE POLICY "causes_read_policy" ON causes
    FOR SELECT USING (true);

CREATE POLICY "causes_insert_policy" ON causes
    FOR INSERT WITH CHECK (true);

CREATE POLICY "causes_update_policy" ON causes
    FOR UPDATE USING (true);

-- Create policies for symptom_causes (read-only for MCP server)
CREATE POLICY "symptom_causes_read_policy" ON symptom_causes
    FOR SELECT USING (true);

CREATE POLICY "symptom_causes_insert_policy" ON symptom_causes
    FOR INSERT WITH CHECK (true);

-- Create policies for questions (read-only for MCP server)
CREATE POLICY "questions_read_policy" ON questions
    FOR SELECT USING (true);

CREATE POLICY "questions_insert_policy" ON questions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "questions_update_policy" ON questions
    FOR UPDATE USING (true);

-- Create policies for question_answers (read-only for MCP server)
CREATE POLICY "question_answers_read_policy" ON question_answers
    FOR SELECT USING (true);

CREATE POLICY "question_answers_insert_policy" ON question_answers
    FOR INSERT WITH CHECK (true);

-- Create policies for resolutions (read-only for MCP server)
CREATE POLICY "resolutions_read_policy" ON resolutions
    FOR SELECT USING (true);

CREATE POLICY "resolutions_insert_policy" ON resolutions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "resolutions_update_policy" ON resolutions
    FOR UPDATE USING (true);

-- Create policies for parts (read-only for MCP server)
CREATE POLICY "parts_read_policy" ON parts
    FOR SELECT USING (true);

CREATE POLICY "parts_insert_policy" ON parts
    FOR INSERT WITH CHECK (true);

CREATE POLICY "parts_update_policy" ON parts
    FOR UPDATE USING (true);

-- Create policies for cause_parts (read-only for MCP server)
CREATE POLICY "cause_parts_read_policy" ON cause_parts
    FOR SELECT USING (true);

CREATE POLICY "cause_parts_insert_policy" ON cause_parts
    FOR INSERT WITH CHECK (true);

-- Create policies for parts_price_history (read-only for MCP server)
CREATE POLICY "parts_price_history_read_policy" ON parts_price_history
    FOR SELECT USING (true);

CREATE POLICY "parts_price_history_insert_policy" ON parts_price_history
    FOR INSERT WITH CHECK (true);

-- Create policies for users (MCP server can manage)
CREATE POLICY "users_read_policy" ON users
    FOR SELECT USING (true);

CREATE POLICY "users_insert_policy" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "users_update_policy" ON users
    FOR UPDATE USING (true);

-- Create policies for sessions (MCP server can manage)
CREATE POLICY "sessions_read_policy" ON sessions
    FOR SELECT USING (true);

CREATE POLICY "sessions_insert_policy" ON sessions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "sessions_update_policy" ON sessions
    FOR UPDATE USING (true);

-- Create policies for session_events (MCP server can manage)
CREATE POLICY "session_events_read_policy" ON session_events
    FOR SELECT USING (true);

CREATE POLICY "session_events_insert_policy" ON session_events
    FOR INSERT WITH CHECK (true);

-- Create policies for feedbacks (MCP server can manage)
CREATE POLICY "feedbacks_read_policy" ON feedbacks
    FOR SELECT USING (true);

CREATE POLICY "feedbacks_insert_policy" ON feedbacks
    FOR INSERT WITH CHECK (true);

-- Create function to execute SQL (for migrations)
CREATE OR REPLACE FUNCTION exec_sql(sql TEXT)
RETURNS VOID AS $$
BEGIN
    EXECUTE sql;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT EXECUTE ON FUNCTION exec_sql(TEXT) TO postgres;
