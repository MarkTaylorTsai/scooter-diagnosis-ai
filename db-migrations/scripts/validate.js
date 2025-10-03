#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const chalk = require('chalk');
require('dotenv').config();

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(chalk.red('Error: Missing required environment variables'));
  console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function validateSchema() {
  try {
    console.log(chalk.blue('Validating database schema...'));
    
    // Check if required tables exist
    const requiredTables = [
      'symptoms',
      'symptom_phrases',
      'causes',
      'symptom_causes',
      'questions',
      'question_answers',
      'resolutions',
      'parts',
      'cause_parts',
      'users',
      'sessions',
      'session_events',
      'feedbacks',
      'parts_price_history'
    ];

    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (tablesError) {
      console.error(chalk.red('Error fetching tables:'), tablesError);
      throw tablesError;
    }

    const existingTables = tables.map(t => t.table_name);
    const missingTables = requiredTables.filter(table => !existingTables.includes(table));

    if (missingTables.length > 0) {
      console.error(chalk.red('Missing required tables:'), missingTables);
      return false;
    }

    console.log(chalk.green('✓ All required tables exist'));

    // Check if required indexes exist
    const { data: indexes, error: indexesError } = await supabase
      .from('pg_indexes')
      .select('indexname, tablename')
      .eq('schemaname', 'public');

    if (indexesError) {
      console.error(chalk.red('Error fetching indexes:'), indexesError);
      throw indexesError;
    }

    const requiredIndexes = [
      'idx_symptoms_search',
      'idx_symptom_phrases_text',
      'idx_causes_symptom_id',
      'idx_questions_symptom_id',
      'idx_resolutions_cause_id',
      'idx_parts_sku',
      'idx_sessions_user_id',
      'idx_session_events_session_id'
    ];

    const existingIndexes = indexes.map(i => i.indexname);
    const missingIndexes = requiredIndexes.filter(index => !existingIndexes.includes(index));

    if (missingIndexes.length > 0) {
      console.warn(chalk.yellow('Missing recommended indexes:'), missingIndexes);
    } else {
      console.log(chalk.green('✓ All recommended indexes exist'));
    }

    // Check if full-text search is configured
    const { data: extensions, error: extensionsError } = await supabase
      .from('pg_extension')
      .select('extname')
      .in('extname', ['pg_trgm', 'unaccent']);

    if (extensionsError) {
      console.error(chalk.red('Error fetching extensions:'), extensionsError);
      throw extensionsError;
    }

    const extensionNames = extensions.map(e => e.extname);
    const missingExtensions = ['pg_trgm', 'unaccent'].filter(ext => !extensionNames.includes(ext));

    if (missingExtensions.length > 0) {
      console.warn(chalk.yellow('Missing recommended extensions:'), missingExtensions);
    } else {
      console.log(chalk.green('✓ All recommended extensions are installed'));
    }

    // Check if RLS policies exist
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('tablename, policyname')
      .eq('schemaname', 'public');

    if (policiesError) {
      console.error(chalk.red('Error fetching policies:'), policiesError);
      throw policiesError;
    }

    if (policies.length === 0) {
      console.warn(chalk.yellow('No RLS policies found - consider enabling Row Level Security'));
    } else {
      console.log(chalk.green(`✓ ${policies.length} RLS policies are configured`));
    }

    console.log(chalk.green('✓ Schema validation completed successfully'));
    return true;

  } catch (error) {
    console.error(chalk.red('Schema validation failed:'), error);
    return false;
  }
}

validateSchema().then(success => {
  process.exit(success ? 0 : 1);
});
