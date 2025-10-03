#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing MCP Server Setup...\n');

// Test 1: Check if all required files exist
console.log('📁 Checking file structure...');
const requiredFiles = [
  'src/index.ts',
  'src/mcp-server.ts',
  'src/config/index.ts',
  'src/types/index.ts',
  'src/utils/logger.ts',
  'src/database/supabase-client.ts',
  'src/database/database-service.ts',
  'src/services/symptom-search-service.ts',
  'src/services/cause-lookup-service.ts',
  'src/services/question-selection-service.ts',
  'src/services/resolution-service.ts',
  'src/services/session-management-service.ts',
  'package.json',
  'tsconfig.json',
  '.eslintrc.js',
  '.prettierrc',
  'jest.config.js',
  'Dockerfile',
  'docker-compose.yml',
  'README.md',
];

let missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.log('❌ Missing files:');
  missingFiles.forEach(file => console.log(`   - ${file}`));
} else {
  console.log('✅ All required files exist');
}

// Test 2: Check package.json structure
console.log('\n📦 Checking package.json...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const requiredDeps = [
    '@modelcontextprotocol/sdk',
    '@supabase/supabase-js',
    'express',
    'dotenv',
    'typescript',
    'jest',
    'eslint',
    'prettier'
  ];
  
  const missingDeps = requiredDeps.filter(dep => !packageJson.dependencies[dep] && !packageJson.devDependencies[dep]);
  
  if (missingDeps.length > 0) {
    console.log('❌ Missing dependencies:');
    missingDeps.forEach(dep => console.log(`   - ${dep}`));
  } else {
    console.log('✅ All required dependencies present');
  }
  
  // Check scripts
  const requiredScripts = ['build', 'start', 'test', 'lint', 'format'];
  const missingScripts = requiredScripts.filter(script => !packageJson.scripts[script]);
  
  if (missingScripts.length > 0) {
    console.log('❌ Missing scripts:');
    missingScripts.forEach(script => console.log(`   - ${script}`));
  } else {
    console.log('✅ All required scripts present');
  }
  
} catch (error) {
  console.log('❌ Error reading package.json:', error.message);
}

// Test 3: Check TypeScript configuration
console.log('\n🔧 Checking TypeScript configuration...');
try {
  const tsconfig = JSON.parse(fs.readFileSync('tsconfig.json', 'utf8'));
  
  if (!tsconfig.compilerOptions) {
    console.log('❌ Missing compilerOptions in tsconfig.json');
  } else {
    console.log('✅ TypeScript configuration looks good');
  }
} catch (error) {
  console.log('❌ Error reading tsconfig.json:', error.message);
}

// Test 4: Check Jest configuration
console.log('\n🧪 Checking Jest configuration...');
try {
  const jestConfigPath = path.join(__dirname, '..', 'jest.config.js');
  if (fs.existsSync(jestConfigPath)) {
    const jestConfig = require(jestConfigPath);
    
    if (!jestConfig.testEnvironment) {
      console.log('❌ Missing testEnvironment in jest.config.js');
    } else {
      console.log('✅ Jest configuration looks good');
    }
  } else {
    console.log('❌ jest.config.js not found');
  }
} catch (error) {
  console.log('❌ Error reading jest.config.js:', error.message);
}

// Test 5: Check Docker configuration
console.log('\n🐳 Checking Docker configuration...');
try {
  const dockerfile = fs.readFileSync('Dockerfile', 'utf8');
  
  if (!dockerfile.includes('FROM node:')) {
    console.log('❌ Dockerfile missing Node.js base image');
  } else if (!dockerfile.includes('COPY package*.json')) {
    console.log('❌ Dockerfile missing package.json copy');
  } else {
    console.log('✅ Dockerfile looks good');
  }
} catch (error) {
  console.log('❌ Error reading Dockerfile:', error.message);
}

// Test 6: Check environment variables
console.log('\n🔐 Checking environment configuration...');
const envExample = fs.readFileSync('env.example', 'utf8');
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_ANON_KEY',
  'MCP_AUTH_TOKEN'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !envExample.includes(envVar));

if (missingEnvVars.length > 0) {
  console.log('❌ Missing environment variables in env.example:');
  missingEnvVars.forEach(envVar => console.log(`   - ${envVar}`));
} else {
  console.log('✅ All required environment variables documented');
}

// Test 7: Check source code structure
console.log('\n📝 Checking source code structure...');
const srcDir = 'src';
const requiredDirs = ['config', 'database', 'services', 'types', 'utils', 'tests'];

let missingDirs = [];
requiredDirs.forEach(dir => {
  if (!fs.existsSync(path.join(srcDir, dir))) {
    missingDirs.push(dir);
  }
});

if (missingDirs.length > 0) {
  console.log('❌ Missing directories:');
  missingDirs.forEach(dir => console.log(`   - src/${dir}`));
} else {
  console.log('✅ All required directories exist');
}

// Test 8: Check for common issues
console.log('\n🔍 Checking for common issues...');

// Check for console.log statements in production code
const srcFiles = fs.readFileSync('src/index.ts', 'utf8');
if (srcFiles.includes('console.log')) {
  console.log('⚠️  Found console.log in production code - consider using logger');
}

// Check for TODO comments
if (srcFiles.includes('TODO') || srcFiles.includes('FIXME')) {
  console.log('⚠️  Found TODO/FIXME comments in code');
}

console.log('\n🎉 Setup validation complete!');
console.log('\n📋 Next steps:');
console.log('1. Run: npm install');
console.log('2. Run: npm run build');
console.log('3. Run: npm test');
console.log('4. Set up environment variables');
console.log('5. Run: npm start');
