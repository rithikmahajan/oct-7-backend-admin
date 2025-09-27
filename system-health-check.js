#!/usr/bin/env node

// Comprehensive System Health Check
const { exec } = require('child_process');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class SystemHealthChecker {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      backend: { status: 'unknown', issues: [] },
      frontend: { status: 'unknown', issues: [] },
      database: { status: 'unknown', issues: [] },
      apis: { tested: 0, passed: 0, failed: 0, details: [] },
      recommendations: []
    };
  }

  log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
  }

  async checkProcesses() {
    this.log('\n🔍 Checking Running Processes...', colors.bold + colors.blue);
    
    return new Promise((resolve) => {
      exec('lsof -i :8080 -i :3001 -i :3000', (error, stdout, stderr) => {
        const processes = {
          backend: false,
          frontend: false,
          ports: []
        };
        
        if (stdout) {
          const lines = stdout.split('\n');
          lines.forEach(line => {
            if (line.includes(':8080')) {
              processes.backend = true;
              processes.ports.push('8080 (Backend)');
            }
            if (line.includes(':3001') || line.includes(':3000')) {
              processes.frontend = true;
              processes.ports.push(line.includes(':3001') ? '3001 (Frontend)' : '3000 (Frontend)');
            }
          });
        }
        
        if (processes.backend) {
          this.log('✅ Backend process found on port 8080', colors.green);
        } else {
          this.log('❌ No backend process on port 8080', colors.red);
          this.results.backend.issues.push('Backend server not running');
        }
        
        if (processes.frontend) {
          this.log('✅ Frontend process found', colors.green);
        } else {
          this.log('❌ No frontend process found', colors.red);
          this.results.frontend.issues.push('Frontend server not running');
        }
        
        resolve(processes);
      });
    });
  }

  async checkBackendHealth() {
    this.log('\n🔍 Checking Backend Health...', colors.bold + colors.blue);
    
    const checks = [
      { name: 'Server Response', url: 'http://localhost:8080' },
      { name: 'API Base', url: 'http://localhost:8080/api' },
      { name: 'Items Endpoint', url: 'http://localhost:8080/api/items?limit=1' },
      { name: 'Filters Endpoint', url: 'http://localhost:8080/api/filters' },
      { name: 'Categories Endpoint', url: 'http://localhost:8080/api/categories' }
    ];
    
    let passedChecks = 0;
    
    for (const check of checks) {
      try {
        const response = await axios.get(check.url, { timeout: 5000 });
        this.log(`✅ ${check.name}: ${response.status}`, colors.green);
        passedChecks++;
      } catch (error) {
        this.log(`❌ ${check.name}: ${error.message}`, colors.red);
        this.results.backend.issues.push(`${check.name} failed: ${error.message}`);
      }
    }
    
    this.results.backend.status = passedChecks === checks.length ? 'healthy' : 'issues';
    return passedChecks;
  }

  async checkFrontendHealth() {
    this.log('\n🔍 Checking Frontend Health...', colors.bold + colors.blue);
    
    const frontendUrls = ['http://localhost:3001', 'http://localhost:3000'];
    let frontendWorking = false;
    
    for (const url of frontendUrls) {
      try {
        const response = await axios.get(url, { timeout: 5000 });
        this.log(`✅ Frontend accessible at ${url}`, colors.green);
        frontendWorking = true;
        break;
      } catch (error) {
        this.log(`❌ Frontend not accessible at ${url}`, colors.red);
      }
    }
    
    if (!frontendWorking) {
      this.results.frontend.issues.push('Frontend not accessible on any port');
      this.results.frontend.status = 'down';
    } else {
      this.results.frontend.status = 'healthy';
    }
    
    return frontendWorking;
  }

  async checkDatabaseConnection() {
    this.log('\n🔍 Checking Database Connection...', colors.bold + colors.blue);
    
    try {
      // Try to fetch items which requires database
      const response = await axios.get('http://localhost:8080/api/items?limit=1', { timeout: 10000 });
      
      if (response.data && (response.data.items || Array.isArray(response.data))) {
        this.log('✅ Database connection working - data retrieved', colors.green);
        this.results.database.status = 'healthy';
        return true;
      } else {
        this.log('⚠️ Database connected but no data returned', colors.yellow);
        this.results.database.issues.push('No data returned from database');
        this.results.database.status = 'issues';
        return false;
      }
    } catch (error) {
      this.log(`❌ Database connection failed: ${error.message}`, colors.red);
      this.results.database.issues.push(`Database connection failed: ${error.message}`);
      this.results.database.status = 'down';
      return false;
    }
  }

  async testCriticalAPIs() {
    this.log('\n🔍 Testing Critical APIs...', colors.bold + colors.blue);
    
    const criticalAPIs = [
      { method: 'GET', url: 'http://localhost:8080/api/items', name: 'Get Items' },
      { method: 'GET', url: 'http://localhost:8080/api/categories', name: 'Get Categories' },
      { method: 'GET', url: 'http://localhost:8080/api/subcategories', name: 'Get SubCategories' },
      { method: 'GET', url: 'http://localhost:8080/api/filters', name: 'Get Filters' },
    ];
    
    let passed = 0;
    
    for (const api of criticalAPIs) {
      try {
        const response = await axios({ 
          method: api.method, 
          url: api.url, 
          timeout: 8000 
        });
        
        this.log(`✅ ${api.name}: ${response.status}`, colors.green);
        this.results.apis.details.push({ ...api, status: response.status, success: true });
        passed++;
      } catch (error) {
        this.log(`❌ ${api.name}: ${error.message}`, colors.red);
        this.results.apis.details.push({ 
          ...api, 
          status: error.response?.status, 
          success: false, 
          error: error.message 
        });
      }
    }
    
    this.results.apis.tested = criticalAPIs.length;
    this.results.apis.passed = passed;
    this.results.apis.failed = criticalAPIs.length - passed;
    
    return passed;
  }

  checkBackendFiles() {
    this.log('\n🔍 Checking Backend Files...', colors.bold + colors.blue);
    
    const criticalFiles = [
      'index.js',
      'package.json',
      'src/routes/FilterRoutes.js',
      'src/controllers/filter/FilterController.js',
      'src/models/Item.js',
      'src/models/Filter.js'
    ];
    
    let missingFiles = [];
    
    criticalFiles.forEach(file => {
      const filePath = path.join(__dirname, file);
      if (fs.existsSync(filePath)) {
        this.log(`✅ ${file}`, colors.green);
      } else {
        this.log(`❌ ${file} - MISSING`, colors.red);
        missingFiles.push(file);
        this.results.backend.issues.push(`Missing critical file: ${file}`);
      }
    });
    
    return missingFiles.length === 0;
  }

  generateRecommendations() {
    this.log('\n🔧 Generating Recommendations...', colors.bold + colors.blue);
    
    // Backend recommendations
    if (this.results.backend.issues.length > 0) {
      if (this.results.backend.issues.some(i => i.includes('not running'))) {
        this.results.recommendations.push({
          priority: 'HIGH',
          category: 'Backend',
          issue: 'Backend server not running',
          solution: 'Start the backend server: cd /path/to/backend && node index.js'
        });
      }
      
      if (this.results.backend.issues.some(i => i.includes('Missing critical file'))) {
        this.results.recommendations.push({
          priority: 'HIGH',
          category: 'Backend',
          issue: 'Critical files missing',
          solution: 'Restore missing files from backup or repository'
        });
      }
    }
    
    // Frontend recommendations
    if (this.results.frontend.issues.length > 0) {
      if (this.results.frontend.issues.some(i => i.includes('not running'))) {
        this.results.recommendations.push({
          priority: 'HIGH',
          category: 'Frontend',
          issue: 'Frontend server not running',
          solution: 'Start the frontend server: cd /path/to/frontend && npm run dev'
        });
      }
    }
    
    // Database recommendations
    if (this.results.database.status === 'down') {
      this.results.recommendations.push({
        priority: 'CRITICAL',
        category: 'Database',
        issue: 'Database connection failed',
        solution: 'Check MongoDB connection string and ensure MongoDB is running'
      });
    }
    
    // API recommendations
    if (this.results.apis.failed > 0) {
      this.results.recommendations.push({
        priority: 'MEDIUM',
        category: 'APIs',
        issue: `${this.results.apis.failed} API endpoints failing`,
        solution: 'Check server logs and ensure all required middleware is properly configured'
      });
    }
    
    // Display recommendations
    if (this.results.recommendations.length > 0) {
      this.results.recommendations.forEach(rec => {
        const priorityColor = rec.priority === 'CRITICAL' ? colors.red : 
                            rec.priority === 'HIGH' ? colors.yellow : colors.blue;
        this.log(`${priorityColor}[${rec.priority}] ${rec.category}:${colors.reset} ${rec.issue}`);
        this.log(`   Solution: ${rec.solution}\n`);
      });
    } else {
      this.log('🎉 No critical issues found!', colors.green);
    }
  }

  async runFullDiagnostic() {
    this.log(`${colors.bold}${colors.blue}🏥 COMPREHENSIVE SYSTEM HEALTH CHECK${colors.reset}`);
    this.log(`Timestamp: ${this.results.timestamp}\n`);
    
    // Run all checks
    await this.checkProcesses();
    const backendHealth = await this.checkBackendHealth();
    const frontendHealth = await this.checkFrontendHealth();
    const databaseHealth = await this.checkDatabaseConnection();
    const apiHealth = await this.testCriticalAPIs();
    const filesCheck = this.checkBackendFiles();
    
    // Generate recommendations
    this.generateRecommendations();
    
    // Final summary
    this.log(`\n${colors.bold}${colors.blue}📊 FINAL SUMMARY${colors.reset}`);
    this.log(`Backend: ${this.results.backend.status}`, 
      this.results.backend.status === 'healthy' ? colors.green : colors.red);
    this.log(`Frontend: ${this.results.frontend.status}`, 
      this.results.frontend.status === 'healthy' ? colors.green : colors.red);
    this.log(`Database: ${this.results.database.status}`, 
      this.results.database.status === 'healthy' ? colors.green : colors.red);
    this.log(`APIs: ${this.results.apis.passed}/${this.results.apis.tested} passing`);
    
    // Save detailed report
    const reportPath = path.join(__dirname, 'system-health-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    this.log(`\n📄 Detailed report saved to: ${reportPath}`, colors.blue);
    
    const allHealthy = this.results.backend.status === 'healthy' && 
                      this.results.frontend.status === 'healthy' && 
                      this.results.database.status === 'healthy' &&
                      this.results.apis.failed === 0;
    
    if (allHealthy) {
      this.log(`\n${colors.green}${colors.bold}🎉 SYSTEM IS HEALTHY - All components working!${colors.reset}`);
    } else {
      this.log(`\n${colors.yellow}${colors.bold}⚠️  SYSTEM HAS ISSUES - Check recommendations above${colors.reset}`);
    }
  }
}

// Run if called directly
if (require.main === module) {
  const checker = new SystemHealthChecker();
  checker.runFullDiagnostic().catch(error => {
    console.error(`${colors.red}${colors.bold}💥 Health check crashed: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}

module.exports = SystemHealthChecker;
