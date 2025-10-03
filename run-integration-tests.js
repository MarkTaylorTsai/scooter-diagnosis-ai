#!/usr/bin/env node

/**
 * Integration Test Runner
 * 
 * This script runs comprehensive integration tests for the LINE Scooter Diagnosis Bot system.
 * It validates the complete system functionality, performance, security, and compliance.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Test configuration
const TEST_CONFIG = {
  timeout: 300000, // 5 minutes
  retries: 3,
  parallel: false,
  verbose: true,
};

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  skipped: 0,
  total: 0,
  startTime: Date.now(),
  errors: [],
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

// Utility functions
const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

const logHeader = (title) => {
  log(`\n${colors.bold}${colors.blue}${'='.repeat(60)}${colors.reset}`);
  log(`${colors.bold}${colors.blue}${title}${colors.reset}`);
  log(`${colors.bold}${colors.blue}${'='.repeat(60)}${colors.reset}\n`);
};

const logTest = (testName, status, error = null) => {
  const statusColor = status === 'PASS' ? 'green' : status === 'FAIL' ? 'red' : 'yellow';
  const statusSymbol = status === 'PASS' ? '✓' : status === 'FAIL' ? '✗' : '⚠';
  
  log(`${statusSymbol} ${testName}`, statusColor);
  
  if (error) {
    log(`  Error: ${error}`, 'red');
    testResults.errors.push({ test: testName, error });
  }
  
  testResults[status.toLowerCase()]++;
  testResults.total++;
};

// Test execution functions
const runTest = async (testName, testFn) => {
  try {
    log(`Running ${testName}...`, 'blue');
    await testFn();
    logTest(testName, 'PASS');
    return true;
  } catch (error) {
    logTest(testName, 'FAIL', error.message);
    return false;
  }
};

const runCommand = (command, cwd = process.cwd()) => {
  try {
    const result = execSync(command, { 
      cwd, 
      encoding: 'utf8',
      timeout: TEST_CONFIG.timeout,
    });
    return { success: true, output: result };
  } catch (error) {
    return { 
      success: false, 
      error: error.message, 
      output: error.stdout || error.stderr 
    };
  }
};

// Test suites
const testSuites = {
  // 1. Environment and Configuration Tests
  environment: async () => {
    logHeader('Environment and Configuration Tests');
    
    // Check required environment variables
    const requiredEnvVars = [
      'LINE_CHANNEL_ACCESS_TOKEN',
      'LINE_CHANNEL_SECRET',
      'OPENAI_API_KEY',
      'MCP_SERVER_URL',
      'MCP_AUTH_TOKEN',
    ];
    
    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        throw new Error(`Missing required environment variable: ${envVar}`);
      }
    }
    
    // Check file structure
    const requiredFiles = [
      'line-bot-vercel/package.json',
      'line-bot-vercel/src/webhook/webhook-handler.ts',
      'mcp-server-supabase/package.json',
      'mcp-server-supabase/src/mcp-server.ts',
      'db-migrations/package.json',
      'db-migrations/migrations/001_initial_schema.sql',
    ];
    
    for (const file of requiredFiles) {
      if (!fs.existsSync(file)) {
        throw new Error(`Missing required file: ${file}`);
      }
    }
  },

  // 2. Build and Compilation Tests
  build: async () => {
    logHeader('Build and Compilation Tests');
    
    // Build LINE Bot App
    const lineBotBuild = runCommand('npm run build', 'line-bot-vercel');
    if (!lineBotBuild.success) {
      throw new Error(`LINE Bot build failed: ${lineBotBuild.error}`);
    }
    
    // Build MCP Server
    const mcpServerBuild = runCommand('npm run build', 'mcp-server-supabase');
    if (!mcpServerBuild.success) {
      throw new Error(`MCP Server build failed: ${mcpServerBuild.error}`);
    }
    
    // Build Database Migrations
    const dbMigrationsBuild = runCommand('npm install', 'db-migrations');
    if (!dbMigrationsBuild.success) {
      throw new Error(`Database migrations setup failed: ${dbMigrationsBuild.error}`);
    }
  },

  // 3. Unit Tests
  unitTests: async () => {
    logHeader('Unit Tests');
    
    // LINE Bot unit tests
    const lineBotTests = runCommand('npm test', 'line-bot-vercel');
    if (!lineBotTests.success) {
      throw new Error(`LINE Bot unit tests failed: ${lineBotTests.error}`);
    }
    
    // MCP Server unit tests
    const mcpServerTests = runCommand('npm test', 'mcp-server-supabase');
    if (!mcpServerTests.success) {
      throw new Error(`MCP Server unit tests failed: ${mcpServerTests.error}`);
    }
  },

  // 4. Integration Tests
  integrationTests: async () => {
    logHeader('Integration Tests');
    
    // LINE Bot integration tests
    const lineBotIntegration = runCommand('npm run test:integration', 'line-bot-vercel');
    if (!lineBotIntegration.success) {
      throw new Error(`LINE Bot integration tests failed: ${lineBotIntegration.error}`);
    }
    
    // MCP Server integration tests
    const mcpServerIntegration = runCommand('npm run test:integration', 'mcp-server-supabase');
    if (!mcpServerIntegration.success) {
      throw new Error(`MCP Server integration tests failed: ${mcpServerIntegration.error}`);
    }
  },

  // 5. Security Tests
  securityTests: async () => {
    logHeader('Security Tests');
    
    // Security compliance tests
    const securityTests = runCommand('npm run test:security', 'line-bot-vercel');
    if (!securityTests.success) {
      throw new Error(`Security tests failed: ${securityTests.error}`);
    }
    
    // Check for security vulnerabilities
    const securityAudit = runCommand('npm audit', 'line-bot-vercel');
    if (!securityAudit.success) {
      log('Security audit found vulnerabilities', 'yellow');
    }
  },

  // 6. Performance Tests
  performanceTests: async () => {
    logHeader('Performance Tests');
    
    // Performance tests
    const performanceTests = runCommand('npm run test:performance', 'line-bot-vercel');
    if (!performanceTests.success) {
      throw new Error(`Performance tests failed: ${performanceTests.error}`);
    }
    
    // Load tests
    const loadTests = runCommand('npm run test:load', 'line-bot-vercel');
    if (!loadTests.success) {
      throw new Error(`Load tests failed: ${loadTests.error}`);
    }
  },

  // 7. End-to-End Tests
  endToEndTests: async () => {
    logHeader('End-to-End Tests');
    
    // Complete system tests
    const e2eTests = runCommand('npm run test:e2e', 'line-bot-vercel');
    if (!e2eTests.success) {
      throw new Error(`End-to-end tests failed: ${e2eTests.error}`);
    }
  },

  // 8. Database Tests
  databaseTests: async () => {
    logHeader('Database Tests');
    
    // Database migration tests
    const migrationTests = runCommand('npm run test:migrations', 'db-migrations');
    if (!migrationTests.success) {
      throw new Error(`Database migration tests failed: ${migrationTests.error}`);
    }
    
    // Database validation
    const dbValidation = runCommand('npm run validate', 'db-migrations');
    if (!dbValidation.success) {
      throw new Error(`Database validation failed: ${dbValidation.error}`);
    }
  },

  // 9. Deployment Tests
  deploymentTests: async () => {
    logHeader('Deployment Tests');
    
    // Docker build test
    const dockerBuild = runCommand('docker build -t scooter-diagnosis-mcp .', 'mcp-server-supabase');
    if (!dockerBuild.success) {
      throw new Error(`Docker build failed: ${dockerBuild.error}`);
    }
    
    // Vercel configuration test
    const vercelConfig = runCommand('vercel --dry-run', 'line-bot-vercel');
    if (!vercelConfig.success) {
      log('Vercel dry-run failed, but this may be expected in CI', 'yellow');
    }
  },

  // 10. Documentation Tests
  documentationTests: async () => {
    logHeader('Documentation Tests');
    
    // Check for required documentation files
    const requiredDocs = [
      'README.md',
      'DEPLOYMENT.md',
      'ACCEPTANCE_CRITERIA_VALIDATION.md',
      'line-bot-vercel/README.md',
      'mcp-server-supabase/README.md',
      'db-migrations/README.md',
    ];
    
    for (const doc of requiredDocs) {
      if (!fs.existsSync(doc)) {
        throw new Error(`Missing required documentation: ${doc}`);
      }
    }
    
    // Check documentation completeness
    const readmeContent = fs.readFileSync('README.md', 'utf8');
    if (!readmeContent.includes('LINE Scooter Diagnosis Bot')) {
      throw new Error('README.md is incomplete');
    }
  },
};

// Main test runner
const runAllTests = async () => {
  logHeader('LINE Scooter Diagnosis Bot - Integration Test Suite');
  log(`Starting comprehensive integration tests...`, 'blue');
  log(`Test configuration: ${JSON.stringify(TEST_CONFIG, null, 2)}`, 'blue');
  
  const startTime = Date.now();
  
  // Run all test suites
  for (const [suiteName, suiteFn] of Object.entries(testSuites)) {
    await runTest(suiteName, suiteFn);
  }
  
  const endTime = Date.now();
  const duration = endTime - startTime;
  
  // Generate test report
  logHeader('Test Results Summary');
  
  log(`Total Tests: ${testResults.total}`, 'blue');
  log(`Passed: ${testResults.passed}`, 'green');
  log(`Failed: ${testResults.failed}`, 'red');
  log(`Skipped: ${testResults.skipped}`, 'yellow');
  log(`Duration: ${Math.round(duration / 1000)}s`, 'blue');
  
  if (testResults.failed > 0) {
    log('\nFailed Tests:', 'red');
    testResults.errors.forEach(({ test, error }) => {
      log(`  ${test}: ${error}`, 'red');
    });
  }
  
  // Generate test report file
  const report = {
    timestamp: new Date().toISOString(),
    duration: duration,
    results: testResults,
    summary: {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      skipped: testResults.skipped,
      successRate: Math.round((testResults.passed / testResults.total) * 100),
    },
  };
  
  fs.writeFileSync('test-report.json', JSON.stringify(report, null, 2));
  log('\nTest report saved to test-report.json', 'blue');
  
  // Exit with appropriate code
  if (testResults.failed > 0) {
    log('\n❌ Some tests failed. Please review the errors above.', 'red');
    process.exit(1);
  } else {
    log('\n✅ All tests passed! System is ready for deployment.', 'green');
    process.exit(0);
  }
};

// Handle process termination
process.on('SIGINT', () => {
  log('\n\nTest execution interrupted by user.', 'yellow');
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  log(`\n\nUncaught exception: ${error.message}`, 'red');
  process.exit(1);
});

// Run the tests
if (require.main === module) {
  runAllTests().catch((error) => {
    log(`\n\nTest runner failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { runAllTests, testSuites };

