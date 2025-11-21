const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n🔧 Google OAuth Setup for StatueStore');
console.log('=====================================\n');

console.log('To set up Google OAuth, you need to:');
console.log('1. Go to https://console.cloud.google.com/');
console.log('2. Create a new project or select an existing one');
console.log('3. Go to "APIs & Services" > "Credentials"');
console.log('4. Click "Create Credentials" > "OAuth 2.0 Client IDs"');
console.log('5. Choose "Web application"');
console.log('6. Add this redirect URI: http://localhost:3000/auth/google/callback');
console.log('7. Copy the Client ID and Client Secret\n');

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function setupOAuth() {
  try {
    console.log('📋 Please enter your Google OAuth credentials:\n');
    
    const clientId = await askQuestion('Enter your Google Client ID: ');
    const clientSecret = await askQuestion('Enter your Google Client Secret: ');
    const adminEmail = await askQuestion('Enter your admin email (will have admin access): ');
    
    if (!clientId || !clientSecret || !adminEmail) {
      console.log('\n❌ All fields are required. Please run the script again.');
      process.exit(1);
    }
    
    // Read current .env file
    const envPath = path.join(__dirname, '.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    
    // Update or add the OAuth credentials
    const envLines = envContent.split('\n');
    const updatedLines = [];
    
    let clientIdUpdated = false;
    let clientSecretUpdated = false;
    let adminEmailUpdated = false;
    
    for (const line of envLines) {
      if (line.startsWith('GOOGLE_CLIENT_ID=')) {
        updatedLines.push(`GOOGLE_CLIENT_ID=${clientId}`);
        clientIdUpdated = true;
      } else if (line.startsWith('GOOGLE_CLIENT_SECRET=')) {
        updatedLines.push(`GOOGLE_CLIENT_SECRET=${clientSecret}`);
        clientSecretUpdated = true;
      } else if (line.startsWith('ADMIN_EMAIL=')) {
        updatedLines.push(`ADMIN_EMAIL=${adminEmail}`);
        adminEmailUpdated = true;
      } else {
        updatedLines.push(line);
      }
    }
    
    // Add missing variables
    if (!clientIdUpdated) {
      updatedLines.push(`GOOGLE_CLIENT_ID=${clientId}`);
    }
    if (!clientSecretUpdated) {
      updatedLines.push(`GOOGLE_CLIENT_SECRET=${clientSecret}`);
    }
    if (!adminEmailUpdated) {
      updatedLines.push(`ADMIN_EMAIL=${adminEmail}`);
    }
    
    // Write updated .env file
    fs.writeFileSync(envPath, updatedLines.join('\n'));
    
    console.log('\n✅ Google OAuth credentials have been saved to .env file!');
    console.log('📧 Admin email set to:', adminEmail);
    console.log('\n🚀 You can now start the server with: npm start');
    console.log('🌐 The website will be available at: http://localhost:3000');
    console.log('\n💡 Tips:');
    console.log('- Sign in with the admin email to access the admin dashboard');
    console.log('- Regular users can browse products without admin privileges');
    
    rl.close();
    
  } catch (error) {
    console.error('\n❌ Error setting up OAuth:', error.message);
    rl.close();
    process.exit(1);
  }
}

// Check if user wants to skip setup and use demo mode
rl.question('\nWould you like to:\n1. Set up Google OAuth (recommended)\n2. Skip and use demo mode for now\n\nEnter your choice (1 or 2): ', (choice) => {
  if (choice === '2') {
    console.log('\n🎯 Demo mode selected!');
    console.log('You can start the server now and use the "Demo Admin Login" button.');
    console.log('Run: npm start');
    rl.close();
    return;
  }
  
  if (choice === '1') {
    console.log('\n🔗 Opening Google Cloud Console...');
    
    // Try to open the Google Cloud Console
    const { exec } = require('child_process');
    exec('start https://console.cloud.google.com/apis/credentials', (error) => {
      if (error) {
        console.log('Please manually open: https://console.cloud.google.com/apis/credentials');
      }
    });
    
    setTimeout(() => {
      setupOAuth();
    }, 2000);
  } else {
    console.log('\n❌ Invalid choice. Please run the script again.');
    rl.close();
  }
});