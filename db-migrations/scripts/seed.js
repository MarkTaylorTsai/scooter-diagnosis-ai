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

async function seedTable(tableName, data) {
  console.log(chalk.blue(`Seeding table: ${tableName}`));
  
  const { error } = await supabase
    .from(tableName)
    .insert(data);

  if (error) {
    console.error(chalk.red(`Error seeding table ${tableName}:`), error);
    throw error;
  }

  console.log(chalk.green(`✓ Table ${tableName} seeded successfully`));
}

async function seedAll() {
  try {
    console.log(chalk.blue('Starting database seeding...'));
    
    const seedDir = path.join(__dirname, '..', 'seed');
    const seedFiles = fs.readdirSync(seedDir)
      .filter(file => file.endsWith('.sql'))
      .sort();

    if (seedFiles.length === 0) {
      console.log(chalk.yellow('No seed files found'));
      return;
    }

    for (const filename of seedFiles) {
      const filePath = path.join(seedDir, filename);
      const sql = fs.readFileSync(filePath, 'utf8');
      
      console.log(chalk.blue(`Executing seed file: ${filename}`));
      
      const { error } = await supabase.rpc('exec_sql', { sql });
      
      if (error) {
        console.error(chalk.red(`Error executing seed file ${filename}:`), error);
        throw error;
      }

      console.log(chalk.green(`✓ Seed file ${filename} executed successfully`));
    }

    console.log(chalk.green(`✓ All seed data loaded successfully`));

  } catch (error) {
    console.error(chalk.red('Seeding failed:'), error);
    process.exit(1);
  }
}

async function seedSpecific(tableName) {
  try {
    console.log(chalk.blue(`Seeding specific table: ${tableName}`));
    
    const filePath = path.join(__dirname, '..', 'seed', `${tableName}.sql`);
    
    if (!fs.existsSync(filePath)) {
      console.error(chalk.red(`Seed file not found: ${tableName}.sql`));
      process.exit(1);
    }

    const sql = fs.readFileSync(filePath, 'utf8');
    
    const { error } = await supabase.rpc('exec_sql', { sql });
    
    if (error) {
      console.error(chalk.red(`Error executing seed file ${tableName}.sql:`), error);
      throw error;
    }

    console.log(chalk.green(`✓ Table ${tableName} seeded successfully`));

  } catch (error) {
    console.error(chalk.red('Seeding failed:'), error);
    process.exit(1);
  }
}

// CLI setup
program
  .name('seed')
  .description('Database seeding tool')
  .version('1.0.0');

program
  .command('run')
  .description('Run all seed files')
  .action(seedAll);

program
  .command('table <name>')
  .description('Seed a specific table')
  .action(seedSpecific);

program.parse();
