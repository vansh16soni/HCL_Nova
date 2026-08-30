const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting LearnWise AI production build...');

try {
  const rootDir = __dirname;
  const frontendDir = path.join(rootDir, 'frontend');
  const backendDir = path.join(rootDir, 'backend');

  console.log('\n📦 Step 1: Installing frontend dependencies & building React app...');
  execSync('npm install --include=dev', { cwd: frontendDir, stdio: 'inherit' });
  execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

  console.log('\n📦 Step 2: Installing backend dependencies...');
  execSync('npm install --production=false', { cwd: backendDir, stdio: 'inherit' });

  console.log('\n✅ Build completed successfully! Ready for production server.');
} catch (error) {
  console.error('\n❌ Build failed:', error.message);
  process.exit(1);
}
