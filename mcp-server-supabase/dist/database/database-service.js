"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseService = exports.DatabaseService = void 0;
const supabase_client_1 = require("./supabase-client");
const logger_1 = require("../utils/logger");
class DatabaseService {
    client;
    constructor() {
        this.client = supabase_client_1.supabaseManager.getClient();
    }
    async searchSymptoms(query, lang = 'en', limit = 10) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('search_symptoms_start', {
                query,
                lang,
                limit,
            });
            const { data, error } = await this.client.rpc('search_symptoms', {
                search_query: query,
                search_language: lang,
                result_limit: limit,
            });
            if (error) {
                throw new Error(`Symptom search failed: ${error.message}`);
            }
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('search_symptoms', duration, {
                query,
                lang,
                limit,
                results_count: data?.length || 0,
            });
            return data || [];
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('search_symptoms_failed', {
                query,
                lang,
                limit,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getCausesBySymptom(symptomId, limit = 10) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('get_causes_by_symptom_start', {
                symptom_id: symptomId,
                limit,
            });
            const { data, error } = await this.client
                .from('symptom_causes')
                .select(`
          cause_id,
          prior_probability,
          causes!inner (
            id,
            name,
            description,
            category
          )
        `)
                .eq('symptom_id', symptomId)
                .order('prior_probability', { ascending: false })
                .limit(limit);
            if (error) {
                throw new Error(`Cause lookup failed: ${error.message}`);
            }
            const causes = data.map((row) => ({
                cause_id: row.causes.id,
                name: row.causes.name,
                description: row.causes.description,
                prior: row.prior_probability,
            }));
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('get_causes_by_symptom', duration, {
                symptom_id: symptomId,
                limit,
                results_count: causes.length,
            });
            return causes;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('get_causes_by_symptom_failed', {
                symptom_id: symptomId,
                limit,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getNextQuestion(symptomId, causes, context = {}) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('get_next_question_start', {
                symptom_id: symptomId,
                causes,
                context,
            });
            const { data: questionsData, error: questionsError } = await this.client
                .from('questions')
                .select(`
          id,
          text,
          type,
          order_priority
        `)
                .eq('symptom_id', symptomId)
                .order('order_priority', { ascending: true })
                .limit(1);
            if (questionsError) {
                throw new Error(`Question retrieval failed: ${questionsError.message}`);
            }
            if (!questionsData || questionsData.length === 0) {
                throw new Error('No questions found for symptom');
            }
            const question = questionsData[0];
            if (!question) {
                throw new Error('No questions found for symptom');
            }
            const { data: answersData, error: answersError } = await this.client
                .from('question_answers')
                .select(`
          key,
          text,
          next_question_id,
          points_to_cause_id,
          evidence_score
        `)
                .eq('question_id', question.id)
                .order('evidence_score', { ascending: false });
            if (answersError) {
                throw new Error(`Answer retrieval failed: ${answersError.message}`);
            }
            const answers = answersData.map((row) => ({
                key: row.key,
                text: row.text,
                next_question_id: row.next_question_id,
                points_to_cause_id: row.points_to_cause_id,
                evidence_score: row.evidence_score,
            }));
            const result = {
                id: question.id,
                text: question.text,
                type: question.type,
                answers,
            };
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('get_next_question', duration, {
                symptom_id: symptomId,
                causes,
                question_id: question.id,
                answers_count: answers.length,
            });
            return result;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('get_next_question_failed', {
                symptom_id: symptomId,
                causes,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getAnswers(questionId) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('get_answers_start', {
                question_id: questionId,
            });
            const { data, error } = await this.client
                .from('question_answers')
                .select(`
          key,
          text,
          next_question_id,
          points_to_cause_id,
          evidence_score
        `)
                .eq('question_id', questionId)
                .order('evidence_score', { ascending: false });
            if (error) {
                throw new Error(`Answer retrieval failed: ${error.message}`);
            }
            const answers = data.map((row) => ({
                key: row.key,
                text: row.text,
                next_question_id: row.next_question_id,
                points_to_cause_id: row.points_to_cause_id,
                evidence_score: row.evidence_score,
            }));
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('get_answers', duration, {
                question_id: questionId,
                results_count: answers.length,
            });
            return answers;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('get_answers_failed', {
                question_id: questionId,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getResolution(causeId) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('get_resolution_start', {
                cause_id: causeId,
            });
            const { data, error } = await this.client
                .from('resolutions')
                .select(`
          id,
          title,
          steps,
          estimated_labor_minutes,
          estimated_cost_min,
          estimated_cost_max,
          currency,
          cause_parts!inner (
            quantity,
            required,
            parts!inner (
              id,
              sku,
              name,
              default_unit_cost,
              parts_price_history (
                price,
                valid_from,
                valid_to
              )
            )
          )
        `)
                .eq('cause_id', causeId)
                .single();
            if (error) {
                throw new Error(`Resolution retrieval failed: ${error.message}`);
            }
            if (!data) {
                throw new Error('Resolution not found for cause');
            }
            const parts = data.cause_parts.map((cp) => {
                const part = cp.parts;
                const priceHistory = part.parts_price_history;
                let unitCost = part.default_unit_cost;
                if (priceHistory && priceHistory.length > 0) {
                    const latestPrice = priceHistory
                        .filter((ph) => ph.valid_from <= new Date() && (!ph.valid_to || ph.valid_to > new Date()))
                        .sort((a, b) => new Date(b.valid_from).getTime() - new Date(a.valid_from).getTime())[0];
                    if (latestPrice) {
                        unitCost = latestPrice.price;
                    }
                }
                return {
                    part_id: part.id,
                    sku: part.sku,
                    name: part.name,
                    unit_cost: unitCost,
                    qty: cp.quantity,
                };
            });
            const resolution = {
                id: data.id,
                title: data.title,
                steps: data.steps,
                estimated_labor_minutes: data.estimated_labor_minutes,
                estimated_cost_min: data.estimated_cost_min,
                estimated_cost_max: data.estimated_cost_max,
                currency: data.currency,
                parts,
            };
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('get_resolution', duration, {
                cause_id: causeId,
                parts_count: parts.length,
            });
            return resolution;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('get_resolution_failed', {
                cause_id: causeId,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async createSession(userId, channel, initialText) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('create_session_start', {
                user_id: userId,
                channel,
                initial_text: initialText.substring(0, 100),
            });
            const { data: userData, error: userError } = await this.client
                .from('users')
                .select('id')
                .eq('line_user_id', userId)
                .single();
            let userIdDb;
            if (userError && userError.code === 'PGRST116') {
                const { data: newUser, error: createUserError } = await this.client
                    .from('users')
                    .insert({
                    line_user_id: userId,
                    display_name: 'User',
                    language: 'en',
                })
                    .select('id')
                    .single();
                if (createUserError) {
                    throw new Error(`User creation failed: ${createUserError.message}`);
                }
                userIdDb = newUser.id;
            }
            else if (userError) {
                throw new Error(`User lookup failed: ${userError.message}`);
            }
            else {
                userIdDb = userData.id;
            }
            const { data, error } = await this.client
                .from('sessions')
                .insert({
                user_id: userIdDb,
                channel,
                initial_user_text: initialText,
                status: 'active',
            })
                .select(`
          id,
          user_id,
          channel,
          initial_user_text,
          created_at,
          updated_at
        `)
                .single();
            if (error) {
                throw new Error(`Session creation failed: ${error.message}`);
            }
            const session = {
                id: data.id,
                user_id: data.user_id,
                channel: data.channel,
                initial_user_text: data.initial_user_text,
                created_at: new Date(data.created_at),
                updated_at: new Date(data.updated_at),
            };
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('create_session', duration, {
                user_id: userId,
                channel,
                session_id: session.id,
            });
            return session;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('create_session_failed', {
                user_id: userId,
                channel,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async logSessionEvent(sessionId, eventType, payload) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('log_session_event_start', {
                session_id: sessionId,
                event_type: eventType,
            });
            const { error } = await this.client
                .from('session_events')
                .insert({
                session_id: sessionId,
                event_type: eventType,
                payload,
            });
            if (error) {
                throw new Error(`Session event logging failed: ${error.message}`);
            }
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('log_session_event', duration, {
                session_id: sessionId,
                event_type: eventType,
            });
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('log_session_event_failed', {
                session_id: sessionId,
                event_type: eventType,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async closeSession(sessionId, finalData) {
        const startTime = Date.now();
        try {
            logger_1.databaseLogger.debug('close_session_start', {
                session_id: sessionId,
                final_data: finalData,
            });
            const { error } = await this.client
                .from('sessions')
                .update({
                status: 'closed',
                closed_at: new Date().toISOString(),
                ...finalData,
            })
                .eq('id', sessionId);
            if (error) {
                throw new Error(`Session closure failed: ${error.message}`);
            }
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.logDatabaseQuery('close_session', duration, {
                session_id: sessionId,
            });
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.databaseLogger.error('close_session_failed', {
                session_id: sessionId,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
}
exports.DatabaseService = DatabaseService;
exports.databaseService = new DatabaseService();
//# sourceMappingURL=database-service.js.map