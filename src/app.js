// Logique métier de l'application (testée par test/app.test.js)

function add(a, b) {
  return a + b;
}

function parseNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function handle(url) {
  const { pathname, searchParams } = new URL(url, 'http://localhost');

  if (pathname === '/health') {
    return { status: 200, body: { status: 'ok' } };
  }

  if (pathname === '/add') {
    const a = parseNumber(searchParams.get('a'));
    const b = parseNumber(searchParams.get('b'));
    if (a === null || b === null) {
      return { status: 400, body: { error: 'Paramètres a et b requis (nombres)' } };
    }
    return { status: 200, body: { result: add(a, b) } };
  }

  return { status: 404, body: { error: 'Route inconnue' } };
}

module.exports = { add, parseNumber, handle };
