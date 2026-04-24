const http = require('http');

const hostname = '0.0.0.0';
const port = 3002;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello, World! This is a test server.\n');
});

server.listen(port, hostname, () => {
  console.log(`Test server running at http://10.10.7.121:${port}/`);
  console.log('Try accessing this URL in your browser');
});