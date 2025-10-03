import { SupabaseClient } from '@supabase/supabase-js';
import { supabaseManager } from './supabase-client';
import { databaseLogger } from '../utils/logger';
import {
  SymptomCandidate,
  Cause,
  Question,
  Answer,
  Resolution,
  Part,
  Session,
} from '../types';

export class DatabaseService {
  private client: SupabaseClient;

  constructor() {
    this.client = supabaseManager.getClient();
  }

  // Symptom operations
  async searchSymptoms(query: string, lang: string = 'en', limit: number = 10): Promise<SymptomCandidate[]> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('search_symptoms_start', {
        query,
        lang,
        limit,
      });

      // Use the custom search function from the database
      const { data, error } = await this.client.rpc('search_symptoms', {
        search_query: query,
        search_language: lang,
        result_limit: limit,
      });

      if (error) {
        throw new Error(`Symptom search failed: ${error.message}`);
      }

      const duration = Date.now() - startTime;
      databaseLogger.logDatabaseQuery('search_symptoms', duration, {
        query,
        lang,
        limit,
        results_count: data?.length || 0,
      });

      return data || [];
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('search_symptoms_failed', {
        query,
        lang,
        limit,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  // Cause operations
  async getCausesBySymptom(symptomId: string, limit: number = 10): Promise<Cause[]> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('get_causes_by_symptom_start', {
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

      const causes: Cause[] = data.map((row: any) => ({
        cause_id: row.causes.id,
        name: row.causes.name,
        description: row.causes.description,
        prior: row.prior_probability,
      }));

      const duration = Date.now() - startTime;
      databaseLogger.logDatabaseQuery('get_causes_by_symptom', duration, {
        symptom_id: symptomId,
        limit,
        results_count: causes.length,
      });

      return causes;
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('get_causes_by_symptom_failed', {
        symptom_id: symptomId,
        limit,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  // Question operations
  async getNextQuestion(symptomId: string, causes: string[], context: object = {}): Promise<Question> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('get_next_question_start', {
        symptom_id: symptomId,
        causes,
        context,
      });

      // Get questions for the symptom, ordered by priority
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

      // Get answers for the question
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

      const answers: Answer[] = answersData.map((row: any) => ({
        key: row.key,
        text: row.text,
        next_question_id: row.next_question_id,
        points_to_cause_id: row.points_to_cause_id,
        evidence_score: row.evidence_score,
      }));

      const result: Question = {
        id: question.id,
        text: question.text,
        type: question.type,
        answers,
      };

      const duration = Date.now() - startTime;
      databaseLogger.logDatabaseQuery('get_next_question', duration, {
        symptom_id: symptomId,
        causes,
        question_id: question.id,
        answers_count: answers.length,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('get_next_question_failed', {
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
      databaseLogger.debug('get_answers_start', {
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

      const answers: Answer[] = data.map((row: any) => ({
        key: row.key,
        text: row.text,
        next_question_id: row.next_question_id,
        points_to_cause_id: row.points_to_cause_id,
        evidence_score: row.evidence_score,
      }));

      const duration = Date.now() - startTime;
      databaseLogger.logDatabaseQuery('get_answers', duration, {
        question_id: questionId,
        results_count: answers.length,
      });

      return answers;
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('get_answers_failed', {
        question_id: questionId,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  // Resolution operations
  async getResolution(causeId: string): Promise<Resolution> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('get_resolution_start', {
        cause_id: causeId,
      });

      // Get resolution with parts and pricing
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

      // Process parts with latest pricing
      const parts: Part[] = data.cause_parts.map((cp: any) => {
        const part = cp.parts;
        const priceHistory = part.parts_price_history;
        
        // Get the latest valid price
        let unitCost = part.default_unit_cost;
        if (priceHistory && priceHistory.length > 0) {
          const latestPrice = priceHistory
            .filter((ph: any) => ph.valid_from <= new Date() && (!ph.valid_to || ph.valid_to > new Date()))
            .sort((a: any, b: any) => new Date(b.valid_from).getTime() - new Date(a.valid_from).getTime())[0];
          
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

      const resolution: Resolution = {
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
      databaseLogger.logDatabaseQuery('get_resolution', duration, {
        cause_id: causeId,
        parts_count: parts.length,
      });

      return resolution;
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('get_resolution_failed', {
        cause_id: causeId,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  // Session operations
  async createSession(userId: string, channel: string, initialText: string): Promise<Session> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('create_session_start', {
        user_id: userId,
        channel,
        initial_text: initialText.substring(0, 100), // Truncate for logging
      });

      // First, ensure user exists
      const { data: userData, error: userError } = await this.client
        .from('users')
        .select('id')
        .eq('line_user_id', userId)
        .single();

      let userIdDb: string;
      if (userError && userError.code === 'PGRST116') {
        // User doesn't exist, create them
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
      } else if (userError) {
        throw new Error(`User lookup failed: ${userError.message}`);
      } else {
        userIdDb = userData.id;
      }

      // Create session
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

      const session: Session = {
        id: data.id,
        user_id: data.user_id,
        channel: data.channel,
        initial_user_text: data.initial_user_text,
        created_at: new Date(data.created_at),
        updated_at: new Date(data.updated_at),
      };

      const duration = Date.now() - startTime;
      databaseLogger.logDatabaseQuery('create_session', duration, {
        user_id: userId,
        channel,
        session_id: session.id,
      });

      return session;
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('create_session_failed', {
        user_id: userId,
        channel,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async logSessionEvent(sessionId: string, eventType: string, payload: object): Promise<void> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('log_session_event_start', {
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
      databaseLogger.logDatabaseQuery('log_session_event', duration, {
        session_id: sessionId,
        event_type: eventType,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('log_session_event_failed', {
        session_id: sessionId,
        event_type: eventType,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }

  async closeSession(sessionId: string, finalData: object): Promise<void> {
    const startTime = Date.now();
    
    try {
      databaseLogger.debug('close_session_start', {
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
      databaseLogger.logDatabaseQuery('close_session', duration, {
        session_id: sessionId,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      databaseLogger.error('close_session_failed', {
        session_id: sessionId,
        duration_ms: duration,
      }, error as Error);
      throw error;
    }
  }
}

// Singleton instance
export const databaseService = new DatabaseService();
