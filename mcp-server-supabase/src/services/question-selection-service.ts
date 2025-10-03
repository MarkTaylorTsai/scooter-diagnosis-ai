import { databaseService } from '../database/database-service';
import { Question, Answer } from '../types';
import { toolLogger } from '../utils/logger';

export class QuestionSelectionService {
  private cache: Map<string, Question> = new Map();
  private cacheTimeout: number = 5 * 60 * 1000; // 5 minutes
  private cacheTimestamps: Map<string, number> = new Map();

  async getNextQuestion(symptomId: string, causes: string[], context: object = {}): Promise<Question> {
    const startTime = Date.now();
    const cacheKey = `${symptomId}:${causes.join(',')}:${JSON.stringify(context)}`;

    try {
      toolLogger.debug('question_selection_start', {
        symptom_id: symptomId,
        causes,
        context,
      });

      // Check cache first
      const cached = this.getCachedResults(cacheKey);
      if (cached) {
        toolLogger.debug('question_selection_cache_hit', {
          symptom_id: symptomId,
          causes,
          question_id: cached.id,
        });
        return cached;
      }

      // Get the next question
      const question = await databaseService.getNextQuestion(symptomId, causes, context);

      // Cache results
      this.setCachedResults(cacheKey, question);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('question_selection', { symptom_id: symptomId, causes, context }, duration, {
        question_id: question.id,
        answers_count: question.answers.length,
        cache_hit: false,
      });

      return question;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('question_selection_failed', {
        symptom_id: symptomId,
        causes,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getAnswers(questionId: string): Promise<Answer[]> {
    const startTime = Date.now();
    
    try {
      toolLogger.debug('get_answers_start', {
        question_id: questionId,
      });

      const answers = await databaseService.getAnswers(questionId);

      const duration = Date.now() - startTime;
      toolLogger.logToolCall('get_answers', { question_id: questionId }, duration, {
        answers_count: answers.length,
      });

      return answers;
    } catch (error) {
      const duration = Date.now() - startTime;
      toolLogger.error('get_answers_failed', {
        question_id: questionId,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async getQuestionWithDiscriminatoryPower(symptomId: string, causes: string[], context: object = {}): Promise<Question> {
    try {
      const question = await this.getNextQuestion(symptomId, causes, context);
      
      // Calculate discriminatory power for each answer
      const answersWithPower = question.answers.map(answer => ({
        ...answer,
        discriminatory_power: this.calculateDiscriminatoryPower(answer, causes),
      }));

      // Sort answers by discriminatory power
      answersWithPower.sort((a, b) => b.discriminatory_power - a.discriminatory_power);

      toolLogger.debug('question_discriminatory_power_calculated', {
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
    } catch (error) {
      toolLogger.error('question_discriminatory_power_failed', {
        symptom_id: symptomId,
        causes,
      }, error as Error);
      throw error;
    }
  }

  private calculateDiscriminatoryPower(answer: Answer, causes: string[]): number {
    // Simple discriminatory power calculation
    // Higher evidence score means more discriminatory
    let power = answer.evidence_score;

    // If answer points to a specific cause, increase power
    if (answer.points_to_cause_id && causes.includes(answer.points_to_cause_id)) {
      power += 0.3;
    }

    // If answer has a next question, increase power (indicates diagnostic path)
    if (answer.next_question_id) {
      power += 0.2;
    }

    return Math.min(power, 1.0); // Cap at 1.0
  }

  async getQuestionByType(symptomId: string, questionType: string, causes: string[], context: object = {}): Promise<Question | null> {
    try {
      const question = await this.getNextQuestion(symptomId, causes, context);
      
      if (question.type === questionType) {
        return question;
      }

      // If the current question doesn't match the type, we might need to implement
      // a more sophisticated question selection algorithm
      toolLogger.debug('question_type_mismatch', {
        symptom_id: symptomId,
        requested_type: questionType,
        actual_type: question.type,
      });

      return question;
    } catch (error) {
      toolLogger.error('question_by_type_failed', {
        symptom_id: symptomId,
        question_type: questionType,
        causes,
      }, error as Error);
      throw error;
    }
  }

  async getQuestionWithContext(symptomId: string, causes: string[], context: object = {}): Promise<Question> {
    try {
      // Enhance context with additional information
      const enhancedContext = {
        ...context,
        timestamp: new Date().toISOString(),
        causes_count: causes.length,
        symptom_id: symptomId,
      };

      return await this.getNextQuestion(symptomId, causes, enhancedContext);
    } catch (error) {
      toolLogger.error('question_with_context_failed', {
        symptom_id: symptomId,
        causes,
        context,
      }, error as Error);
      throw error;
    }
  }

  private getCachedResults(cacheKey: string): Question | null {
    const timestamp = this.cacheTimestamps.get(cacheKey);
    if (!timestamp || Date.now() - timestamp > this.cacheTimeout) {
      this.cache.delete(cacheKey);
      this.cacheTimestamps.delete(cacheKey);
      return null;
    }

    return this.cache.get(cacheKey) || null;
  }

  private setCachedResults(cacheKey: string, results: Question): void {
    this.cache.set(cacheKey, results);
    this.cacheTimestamps.set(cacheKey, Date.now());
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
    toolLogger.info('question_selection_cache_cleared');
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
export const questionSelectionService = new QuestionSelectionService();
