const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up StatueStore in Demo Mode...\n');

// Update .env with demo credentials
const envPath = path.join(__dirname, '.env');
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Generate a secure session secret
const sessionSecret = require('crypto').randomBytes(32).toString('hex');

const envConfig = `MONGODB_URI=mongodb://localhost:27017/statue_store
SESSION_SECRET=${sessionSecret}
GOOGLE_CLIENT_ID=demo_client_id
GOOGLE_CLIENT_SECRET=demo_client_secret
PORT=3000
ADMIN_EMAIL=admin@statuestore.demo
NODE_ENV=development`;

fs.writeFileSync(envPath, envConfig);

console.log('✅ Demo configuration saved to .env file');
console.log('📧 Demo admin email: admin@statuestore.demo');
console.log('🔒 Session secret generated automatically');

console.log('\n🎯 Demo Mode Features:');
console.log('- Use "Demo Admin Login" button on login page');
console.log('- Full admin access to add/edit/delete products');
console.log('- All features work except Google OAuth');

console.log('\n🚀 Starting the server...');

// Start the server automatically
const { spawn } = require('child_process');

const server = spawn('npm', ['start'], {
  stdio: 'inherit',
  shell: true,
  cwd: __dirname
});

server.on('error', (error) => {
  console.error('❌ Error starting server:', error.message);
});

console.log('\n🌐 Server will be available at: http://localhost:3000');
console.log('📝 Click "Login" then "Demo Admin Login" to access admin panel');

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down server...');
  server.kill();
  process.exit(0);
});