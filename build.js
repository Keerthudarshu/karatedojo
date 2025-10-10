const fs = require('fs');
const path = require('path');

// Function to copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const files = fs.readdirSync(src);
  
  for (const file of files) {
    const srcPath = path.join(src, file);
    const destPath = path.join(dest, file);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Function to copy file
function copyFile(src, dest) {
  fs.copyFileSync(src, dest);
}

console.log('🔄 Building static files for Vercel...');

// Preserve existing public files before rebuilding
let existingPublicFiles = {};
if (fs.existsSync('public')) {
  console.log('💾 Backing up existing public files...');
  const publicFiles = fs.readdirSync('public');
  for (const file of publicFiles) {
    const filePath = path.join('public', file);
    if (fs.statSync(filePath).isFile()) {
      existingPublicFiles[file] = fs.readFileSync(filePath);
      console.log(`   - Backed up: ${file}`);
    }
  }
}

// Create public directory
if (fs.existsSync('public')) {
  fs.rmSync('public', { recursive: true, force: true });
}
fs.mkdirSync('public', { recursive: true });

// Copy files and directories to public
try {
  console.log('📄 Copying index.html...');
  copyFile('index.html', 'public/index.html');
  
  console.log('🎨 Copying CSS files...');
  copyDir('css', 'public/css');
  
  console.log('🖼️ Copying images...');
  copyDir('image', 'public/image');
  
  console.log('📁 Copying pages...');
  copyDir('pages', 'public/pages');
  
  // Restore backed up public files
  if (Object.keys(existingPublicFiles).length > 0) {
    console.log('📄 Restoring backed up public files...');
    for (const [filename, content] of Object.entries(existingPublicFiles)) {
      const filePath = path.join('public', filename);
      fs.writeFileSync(filePath, content);
      console.log(`   - Restored: ${filename}`);
    }
  }
  
  console.log('✅ Build completed! Files copied to public directory.');
  console.log('📁 Public directory contents:');
  
  function listDir(dir, prefix = '') {
    const items = fs.readdirSync(dir);
    items.forEach(item => {
      const itemPath = path.join(dir, item);
      if (fs.statSync(itemPath).isDirectory()) {
        console.log(`${prefix}📁 ${item}/`);
        listDir(itemPath, prefix + '  ');
      } else {
        console.log(`${prefix}📄 ${item}`);
      }
    });
  }
  
  listDir('public');
  
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}