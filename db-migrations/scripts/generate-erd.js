#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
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

async function generateERD() {
  try {
    console.log(chalk.blue('Generating ER diagram...'));
    
    // Get table information
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .neq('table_name', 'schema_migrations');

    if (tablesError) {
      console.error(chalk.red('Error fetching tables:'), tablesError);
      throw tablesError;
    }

    // Get column information
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select('table_name, column_name, data_type, is_nullable, column_default')
      .eq('table_schema', 'public')
      .in('table_name', tables.map(t => t.table_name));

    if (columnsError) {
      console.error(chalk.red('Error fetching columns:'), columnsError);
      throw columnsError;
    }

    // Get foreign key information
    const { data: foreignKeys, error: fkError } = await supabase
      .from('information_schema.key_column_usage')
      .select('table_name, column_name, referenced_table_name, referenced_column_name')
      .eq('table_schema', 'public')
      .not('referenced_table_name', 'is', null);

    if (fkError) {
      console.error(chalk.red('Error fetching foreign keys:'), fkError);
      throw fkError;
    }

    // Generate Mermaid ER diagram
    let mermaid = 'erDiagram\n';
    
    // Add tables
    for (const table of tables) {
      const tableColumns = columns.filter(c => c.table_name === table.table_name);
      mermaid += `    ${table.table_name} {\n`;
      
      for (const column of tableColumns) {
        const nullable = column.is_nullable === 'YES' ? '?' : '';
        const type = column.data_type.toUpperCase();
        mermaid += `        ${type}${nullable} ${column.column_name}\n`;
      }
      
      mermaid += '    }\n';
    }

    // Add relationships
    for (const fk of foreignKeys) {
      mermaid += `    ${fk.table_name} ||--o{ ${fk.referenced_table_name} : "${fk.column_name}"\n`;
    }

    // Save to file
    const outputPath = path.join(__dirname, '..', 'docs', 'erd.mmd');
    fs.writeFileSync(outputPath, mermaid);
    
    console.log(chalk.green(`✓ ER diagram generated: ${outputPath}`));
    console.log(chalk.yellow('Note: Convert to PNG using Mermaid CLI or online tools'));

  } catch (error) {
    console.error(chalk.red('ER diagram generation failed:'), error);
    process.exit(1);
  }
}

generateERD();
