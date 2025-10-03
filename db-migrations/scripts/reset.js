#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const { program } = require('commander');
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

async function resetDatabase() {
  try {
    console.log(chalk.red('WARNING: This will delete ALL data in the database!'));
    console.log(chalk.yellow('This action cannot be undone.'));
    
    // In a real implementation, you might want to add a confirmation prompt
    console.log(chalk.blue('Resetting database...'));
    
    // Drop all tables in reverse dependency order
    const dropTablesSQL = `
      -- Drop tables in reverse dependency order
      DROP TABLE IF EXISTS schema_migrations CASCADE;
      DROP TABLE IF EXISTS feedbacks CASCADE;
      DROP TABLE IF EXISTS session_events CASCADE;
      DROP TABLE IF EXISTS sessions CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
      DROP TABLE IF EXISTS parts_price_history CASCADE;
      DROP TABLE IF EXISTS cause_parts CASCADE;
      DROP TABLE IF EXISTS parts CASCADE;
      DROP TABLE IF EXISTS resolutions CASCADE;
      DROP TABLE IF EXISTS question_answers CASCADE;
      DROP TABLE IF EXISTS questions CASCADE;
      DROP TABLE IF EXISTS symptom_causes CASCADE;
      DROP TABLE IF EXISTS causes CASCADE;
      DROP TABLE IF EXISTS symptom_phrases CASCADE;
      DROP TABLE IF EXISTS symptoms CASCADE;
      
      -- Drop extensions
      DROP EXTENSION IF EXISTS pg_trgm CASCADE;
      DROP EXTENSION IF EXISTS unaccent CASCADE;
    `;

    const { error } = await supabase.rpc('exec_sql', { sql: dropTablesSQL });
    
    if (error) {
      console.error(chalk.red('Error resetting database:'), error);
      throw error;
    }

    console.log(chalk.green('✓ Database reset successfully'));

  } catch (error) {
    console.error(chalk.red('Reset failed:'), error);
    process.exit(1);
  }
}

// CLI setup
program
  .name('reset')
  .description('Reset database (WARNING: This will delete all data)')
  .version('1.0.0');

program
  .command('run')
  .description('Reset the database')
  .action(resetDatabase);

program.parse();
