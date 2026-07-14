const http = require('http');
const req = http.request('http://localhost:3000/api/students', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('STATUS:', res.statusCode, 'DATA:', data));
});
req.end();
