const http = require('node:http');
const { handle } = require('./app');

const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const { status, body } = handle(req.url);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
});

server.listen(port, () => {
  console.log(`Application démarrée sur le port ${port}`);
});
