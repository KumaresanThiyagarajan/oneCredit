const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Simple route
app.get('/', (req, res) => {
  try {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>StatueStore - Test</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; background: #f8f9fa; }
          .container { max-width: 800px; margin: 0 auto; background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .success { color: #28a745; }
          .btn { display: inline-block; padding: 0.75rem 1.5rem; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 0.5rem; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🎉 StatueStore Website is Working!</h1>
          <p class="success">✅ Server is running successfully on port 3000</p>
          <p class="success">✅ Static files are being served</p>
          <p class="success">✅ Express is configured properly</p>
          
          <h2>🚀 Next Steps:</h2>
          <p>The basic server is working. Now let's test the full application:</p>
          
          <a href="/test-full" class="btn">Test Full Application</a>
          <a href="/login" class="btn">Go to Login Page</a>
          
          <h2>📊 Server Info:</h2>
          <ul>
            <li><strong>Port:</strong> 3000</li>
            <li><strong>Time:</strong> ${new Date().toISOString()}</li>
            <li><strong>Status:</strong> Running</li>
          </ul>
          
          <h2>🔧 Troubleshooting:</h2>
          <p>If you see this page, the server is working correctly!</p>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).send('Server Error: ' + error.message);
  }
});

app.get('/test-full', (req, res) => {
  res.send(`
    <h1>Testing Full Application...</h1>
    <p>If you see this, routing is working!</p>
    <a href="/">Back to Home</a>
  `);
});

app.listen(PORT, () => {
  console.log(`🚀 Test server is running at http://localhost:${PORT}`);
  console.log(`📅 Started at: ${new Date().toISOString()}`);
  console.log(`🌐 Open your browser and go to: http://localhost:${PORT}`);
  console.log('✅ Server is ready for testing!');
});

// Keep the server running
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down server...');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});