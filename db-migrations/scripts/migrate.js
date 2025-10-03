#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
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

// Migration tracking table
const MIGRATIONS_TABLE = 'schema_migrations';

async function createMigrationsTable() {
  const { error } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id SERIAL PRIMARY KEY,
        version VARCHAR(255) NOT NULL UNIQUE,
        filename VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT NOW()
      );
    `
  });

  if (error) {
    console.error(chalk.red('Error creating migrations table:'), error);
    throw error;
  }
}

async function getExecutedMigrations() {
  const { data, error } = await supabase
    .from(MIGRATIONS_TABLE)
    .select('version')
    .order('executed_at');

  if (error) {
    console.error(chalk.red('Error fetching executed migrations:'), error);
    throw error;
  }

  return data.map(row => row.version);
}

async function executeMigration(filename, sql) {
  console.log(chalk.blue(`Executing migration: ${filename}`));
  
  const { error } = await supabase.rpc('exec_sql', { sql });
  
  if (error) {
    console.error(chalk.red(`Error executing migration ${filename}:`), error);
    throw error;
  }

  // Record migration
  const { error: insertError } = await supabase
    .from(MIGRATIONS_TABLE)
    .insert({
      version: filename.replace('.sql', ''),
      filename: filename
    });

  if (insertError) {
    console.error(chalk.red('Error recording migration:'), insertError);
    throw insertError;
  }

  console.log(chalk.green(`✓ Migration ${filename} executed successfully`));
}

async function runMigrations() {
  try {
    console.log(chalk.blue('Starting database migrations...'));
    
    // Create migrations table if it doesn't exist
    await createMigrationsTable();
    
    // Get list of migration files
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();

    if (migrationFiles.length === 0) {
      console.log(chalk.yellow('No migration files found'));
      return;
    }

    // Get executed migrations
    const executedMigrations = await getExecutedMigrations();
    
    // Find pending migrations
    const pendingMigrations = migrationFiles.filter(file => {
      const version = file.replace('.sql', '');
      return !executedMigrations.includes(version);
    });

    if (pendingMigrations.length === 0) {
      console.log(chalk.green('✓ All migrations are up to date'));
      return;
    }

    console.log(chalk.yellow(`Found ${pendingMigrations.length} pending migrations`));

    // Execute pending migrations
    for (const filename of pendingMigrations) {
      const filePath = path.join(migrationsDir, filename);
      const sql = fs.readFileSync(filePath, 'utf8');
      
      await executeMigration(filename, sql);
    }

    console.log(chalk.green(`✓ All migrations completed successfully`));

  } catch (error) {
    console.error(chalk.red('Migration failed:'), error);
    process.exit(1);
  }
}

async function runSpecificMigration(migrationName) {
  try {
    console.log(chalk.blue(`Running specific migration: ${migrationName}`));
    
    await createMigrationsTable();
    
    const filePath = path.join(__dirname, '..', 'migrations', `${migrationName}.sql`);
    
    if (!fs.existsSync(filePath)) {
      console.error(chalk.red(`Migration file not found: ${migrationName}.sql`));
      process.exit(1);
    }

    const sql = fs.readFileSync(filePath, 'utf8');
    await executeMigration(`${migrationName}.sql`, sql);

  } catch (error) {
    console.error(chalk.red('Migration failed:'), error);
    process.exit(1);
  }
}

// CLI setup
program
  .name('migrate')
  .description('Database migration tool')
  .version('1.0.0');

program
  .command('run')
  .description('Run all pending migrations')
  .action(runMigrations);

program
  .command('migration <name>')
  .description('Run a specific migration')
  .action(runSpecificMigration);

program.parse();
