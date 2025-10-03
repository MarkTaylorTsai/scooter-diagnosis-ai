"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.questionSelectionService = exports.QuestionSelectionService = void 0;
const database_service_1 = require("../database/database-service");
const logger_1 = require("../utils/logger");
class QuestionSelectionService {
    cache = new Map();
    cacheTimeout = 5 * 60 * 1000;
    cacheTimestamps = new Map();
    async getNextQuestion(symptomId, causes, context = {}) {
        const startTime = Date.now();
        const cacheKey = `${symptomId}:${causes.join(',')}:${JSON.stringify(context)}`;
        try {
            logger_1.toolLogger.debug('question_selection_start', {
                symptom_id: symptomId,
                causes,
                context,
            });
            const cached = this.getCachedResults(cacheKey);
            if (cached) {
                logger_1.toolLogger.debug('question_selection_cache_hit', {
                    symptom_id: symptomId,
                    causes,
                    question_id: cached.id,
                });
                return cached;
            }
            const question = await database_service_1.databaseService.getNextQuestion(symptomId, causes, context);
            this.setCachedResults(cacheKey, question);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('question_selection', { symptom_id: symptomId, causes, context }, duration, {
                question_id: question.id,
                answers_count: question.answers.length,
                cache_hit: false,
            });
            return question;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('question_selection_failed', {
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
            logger_1.toolLogger.debug('get_answers_start', {
                question_id: questionId,
            });
            const answers = await database_service_1.databaseService.getAnswers(questionId);
            const duration = Date.now() - startTime;
            logger_1.toolLogger.logToolCall('get_answers', { question_id: questionId }, duration, {
                answers_count: answers.length,
            });
            return answers;
        }
        catch (error) {
            const duration = Date.now() - startTime;
            logger_1.toolLogger.error('get_answers_failed', {
                question_id: questionId,
                duration_ms: duration,
            }, error);
            throw error;
        }
    }
    async getQuestionWithDiscriminatoryPower(symptomId, causes, context = {}) {
        try {
            const question = await this.getNextQuestion(symptomId, causes, context);
            const answersWithPower = question.answers.map(answer => ({
                ...answer,
                discriminatory_power: this.calculateDiscriminatoryPower(answer, causes),
            }));
            answersWithPower.sort((a, b) => b.discriminatory_power - a.discriminatory_power);
            logger_1.toolLogger.debug('question_discriminatory_power_calculated', {
                question_id: question.id,
                answers_with_power: answersWithPower.map(a => ({
                    key: a.key,
                    power: a.discriminatory_power,
                })),
            });
            return {
                ...question,
                answers: answersWithPower,
            };
        }
        catch (error) {
            logger_1.toolLogger.error('question_discriminatory_power_failed', {
                symptom_id: symptomId,
                causes,
            }, error);
            throw error;
        }
    }
    calculateDiscriminatoryPower(answer, causes) {
        let power = answer.evidence_score;
        if (answer.points_to_cause_id && causes.includes(answer.points_to_cause_id)) {
            power += 0.3;
        }
        if (answer.next_question_id) {
            power += 0.2;
        }
        return Math.min(power, 1.0);
    }
    async getQuestionByType(symptomId, questionType, causes, context = {}) {
        try {
            const question = await this.getNextQuestion(symptomId, causes, context);
            if (question.type === questionType) {
                return question;
            }
            logger_1.toolLogger.debug('question_type_mismatch', {
                symptom_id: symptomId,
                requested_type: questionType,
                actual_type: question.type,
            });
            return question;
        }
        catch (error) {
            logger_1.toolLogger.error('question_by_type_failed', {
                symptom_id: symptomId,
                question_type: questionType,
                causes,
            }, error);
            throw error;
        }
    }
    async getQuestionWithContext(symptomId, causes, context = {}) {
        try {
            const enhancedContext = {
                ...context,
                timestamp: new Date().toISOString(),
                causes_count: causes.length,
                symptom_id: symptomId,
            };
            return await this.getNextQuestion(symptomId, causes, enhancedContext);
        }
        catch (error) {
            logger_1.toolLogger.error('question_with_context_failed', {
                symptom_id: symptomId,
                causes,
                context,
            }, error);
            throw error;
        }
    }
    getCachedResults(cacheKey) {
        const timestamp = this.cacheTimestamps.get(cacheKey);
        if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
            this.cache.delete(cacheKey);
            this.cacheTimestamps.delete(cacheKey);
            return null;
        }
        return this.cache.get(cacheKey) || null;
    }
    setCachedResults(cacheKey, results) {
        this.cache.set(cacheKey, results);
        this.cacheTimestamps.set(cacheKey, Date.now());
    }
    clearCache() {
        this.cache.clear();
        this.cacheTimestamps.clear();
        logger_1.toolLogger.info('question_selection_cache_cleared');
    }
    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys()),
        };
    }
}
exports.QuestionSelectionService = QuestionSelectionService;
exports.questionSelectionService = new QuestionSelectionService();
//# sourceMappingURL=question-selection-service.js.map