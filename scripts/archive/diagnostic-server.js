const http = require('http');
const fs = require('fs');
const path = require('path');

// Create a simple HTTP server
const server = http.createServer((req, res) => {
  // Serve a simple HTML page
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Diagnostic Server</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #333; }
            .status { padding: 15px; border-radius: 4px; margin: 20px 0; }
            .success { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
            .info { background-color: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
            .port-info { font-weight: bold; color: #007bff; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>System Diagnostic Server</h1>
            <div class="status success">
                <strong>Success!</strong> This diagnostic server is running correctly.
            </div>
            <div class="status info">
                <p>If you can see this page, your system can serve web content.</p>
                <p>If you still can't access the Next.js application, the issue is specific to that application or your browser configuration.</p>
            </div>
            <h2>Troubleshooting Steps:</h2>
            <ol>
                <li>Try accessing the Next.js app in a different browser</li>
                <li>Try accessing in incognito/private mode</li>
                <li>Check your firewall and antivirus settings</li>
                <li>Clear your browser cache and DNS cache</li>
            </ol>
        </div>
    </body>
    </html>
  `;
  
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
});

// Find an available port
function findAvailablePort(startPort, callback) {
  const testPort = (port) => {
    const tester = server.listen(port, () => {
      tester.close(() => callback(port));
    }).on('error', () => {
      testPort(port + 1);
    });
  };
  testPort(startPort);
}

// Start server on an available port
findAvailablePort(3005, (port) => {
  server.listen(port, '0.0.0.0', () => {
    console.log(`\nDiagnostic server running at:`);
    console.log(`  Local: http://localhost:${port}`);
    console.log(`  Network: http://10.10.7.121:${port}`);
    console.log(`\nTry accessing this URL in your browser.`);
    console.log(`If you can see this page but not the Next.js app, the issue is specific to the Next.js application.`);
  });
});