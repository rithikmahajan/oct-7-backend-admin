#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class FilenameCaseChecker {
  constructor() {
    this.issues = [];
    this.fileMap = new Map(); // Track actual filenames
    this.importIssues = [];
  }

  // Scan directory recursively to build file map
  scanDirectory(dir, baseDir = '') {
    try {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          // Skip node_modules, .git, dist, build directories
          if (['node_modules', '.git', 'dist', 'build', '.next', 'coverage'].includes(item)) {
            continue;
          }
          this.scanDirectory(fullPath, baseDir);
        } else if (stat.isFile()) {
          // Store relative path and actual filename
          const relativePath = path.relative(baseDir || dir, fullPath);
          const fileName = path.basename(fullPath);
          const dirName = path.dirname(relativePath);
          
          // Check for potential case conflicts
          const lowerFileName = fileName.toLowerCase();
          if (this.fileMap.has(lowerFileName)) {
            const existing = this.fileMap.get(lowerFileName);
            if (existing.actualName !== fileName) {
              this.issues.push({
                type: 'case_conflict',
                file1: existing.path,
                file2: relativePath,
                issue: `Potential case conflict: '${existing.actualName}' vs '${fileName}'`
              });
            }
          } else {
            this.fileMap.set(lowerFileName, {
              actualName: fileName,
              path: relativePath,
              fullPath: fullPath
            });
          }
        }
      }
    } catch (error) {
      console.warn(`Warning: Cannot read directory ${dir}: ${error.message}`);
    }
  }

  // Check import statements in JavaScript/TypeScript files
  checkImports(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach((line, lineNum) => {
        // Match various import patterns
        const importPatterns = [
          /require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
          /import\s+.*?from\s+['"`]([^'"`]+)['"`]/g,
          /import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
          /export\s+.*?from\s+['"`]([^'"`]+)['"`]/g
        ];

        importPatterns.forEach(pattern => {
          let match;
          while ((match = pattern.exec(line)) !== null) {
            const importPath = match[1];
            
            // Skip external modules (those without relative paths)
            if (!importPath.startsWith('./') && !importPath.startsWith('../')) {
              continue;
            }

            this.validateImportPath(filePath, importPath, lineNum + 1, line.trim());
          }
        });
      });
    } catch (error) {
      console.warn(`Warning: Cannot read file ${filePath}: ${error.message}`);
    }
  }

  validateImportPath(sourceFile, importPath, lineNumber, lineContent) {
    try {
      const sourceDir = path.dirname(sourceFile);
      let targetPath = path.resolve(sourceDir, importPath);
      
      // Try different extensions if not specified
      const extensions = ['', '.js', '.jsx', '.ts', '.tsx', '.json'];
      let actualFile = null;

      for (const ext of extensions) {
        const testPath = targetPath + ext;
        if (fs.existsSync(testPath)) {
          actualFile = testPath;
          break;
        }
      }

      if (!actualFile) {
        // Check if it's a directory with index file
        if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
          for (const ext of extensions) {
            const indexPath = path.join(targetPath, 'index' + ext);
            if (fs.existsSync(indexPath)) {
              actualFile = indexPath;
              break;
            }
          }
        }
      }

      if (actualFile) {
        // Check if the case matches
        const actualFileName = path.basename(actualFile);
        const importedFileName = path.basename(importPath);
        
        // Remove extension from imported name for comparison
        const importedBaseName = importedFileName.replace(/\.[^/.]+$/, "");
        const actualBaseName = actualFileName.replace(/\.[^/.]+$/, "");

        if (importedBaseName !== actualBaseName && importedBaseName.toLowerCase() === actualBaseName.toLowerCase()) {
          this.importIssues.push({
            type: 'import_case_mismatch',
            sourceFile: path.relative(process.cwd(), sourceFile),
            line: lineNumber,
            lineContent: lineContent,
            importPath: importPath,
            actualFile: path.relative(process.cwd(), actualFile),
            issue: `Import case mismatch: importing '${importedBaseName}' but actual file is '${actualBaseName}'`
          });
        }
      } else {
        this.importIssues.push({
          type: 'broken_import',
          sourceFile: path.relative(process.cwd(), sourceFile),
          line: lineNumber,
          lineContent: lineContent,
          importPath: importPath,
          issue: `Broken import: file not found '${importPath}'`
        });
      }
    } catch (error) {
      // Ignore validation errors for complex paths
    }
  }

  // Check all JavaScript/TypeScript files for import issues
  checkAllImports(baseDir) {
    const jsExtensions = ['.js', '.jsx', '.ts', '.tsx'];
    
    const checkDirectory = (dir) => {
      try {
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
          const fullPath = path.join(dir, item);
          const stat = fs.statSync(fullPath);
          
          if (stat.isDirectory()) {
            if (['node_modules', '.git', 'dist', 'build', '.next', 'coverage'].includes(item)) {
              continue;
            }
            checkDirectory(fullPath);
          } else if (stat.isFile()) {
            const ext = path.extname(fullPath);
            if (jsExtensions.includes(ext)) {
              this.checkImports(fullPath);
            }
          }
        }
      } catch (error) {
        console.warn(`Warning: Cannot read directory ${dir}: ${error.message}`);
      }
    };

    checkDirectory(baseDir);
  }

  generateReport() {
    console.log('\n🔍 FILENAME CASE ANALYSIS REPORT');
    console.log('=====================================\n');

    // Case conflicts
    if (this.issues.length > 0) {
      console.log('❌ CASE CONFLICTS FOUND:');
      console.log('------------------------');
      this.issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue.issue}`);
        console.log(`   File 1: ${issue.file1}`);
        console.log(`   File 2: ${issue.file2}\n`);
      });
    } else {
      console.log('✅ No filename case conflicts found\n');
    }

    // Import issues
    if (this.importIssues.length > 0) {
      console.log('❌ IMPORT CASE ISSUES FOUND:');
      console.log('----------------------------');
      
      const caseIssues = this.importIssues.filter(i => i.type === 'import_case_mismatch');
      const brokenImports = this.importIssues.filter(i => i.type === 'broken_import');

      if (caseIssues.length > 0) {
        console.log('\n🔸 Case Mismatches:');
        caseIssues.forEach((issue, index) => {
          console.log(`${index + 1}. ${issue.issue}`);
          console.log(`   File: ${issue.sourceFile}:${issue.line}`);
          console.log(`   Line: ${issue.lineContent}`);
          console.log(`   Expected: ${issue.actualFile}\n`);
        });
      }

      if (brokenImports.length > 0) {
        console.log('\n🔸 Broken Imports:');
        brokenImports.forEach((issue, index) => {
          console.log(`${index + 1}. ${issue.issue}`);
          console.log(`   File: ${issue.sourceFile}:${issue.line}`);
          console.log(`   Line: ${issue.lineContent}\n`);
        });
      }
    } else {
      console.log('✅ No import case issues found\n');
    }

    // Summary
    console.log('📊 SUMMARY:');
    console.log('-----------');
    console.log(`Total files scanned: ${this.fileMap.size}`);
    console.log(`Case conflicts: ${this.issues.length}`);
    console.log(`Import case mismatches: ${this.importIssues.filter(i => i.type === 'import_case_mismatch').length}`);
    console.log(`Broken imports: ${this.importIssues.filter(i => i.type === 'broken_import').length}`);
    
    if (this.issues.length > 0 || this.importIssues.length > 0) {
      console.log('\n⚠️  Issues found! Please review and fix the case mismatches above.');
      return false;
    } else {
      console.log('\n✅ All filename cases are consistent!');
      return true;
    }
  }

  run(directories = ['.']) {
    console.log('🔍 Scanning for filename case issues...\n');
    
    directories.forEach(dir => {
      if (fs.existsSync(dir)) {
        console.log(`📁 Scanning directory: ${dir}`);
        this.scanDirectory(dir, dir);
        this.checkAllImports(dir);
      } else {
        console.warn(`Warning: Directory ${dir} does not exist`);
      }
    });

    return this.generateReport();
  }
}

// Main execution
if (require.main === module) {
  const checker = new FilenameCaseChecker();
  
  // Check both backend and frontend
  const directories = [
    './src',           // Backend source
    './final/src'      // Frontend source
  ];

  const success = checker.run(directories);
  process.exit(success ? 0 : 1);
}

module.exports = FilenameCaseChecker;
