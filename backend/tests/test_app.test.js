const assert = require('node:assert/strict');
const { test } = require('node:test');
const app = require('../src/app');

async function withServer(run) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('unknown routes return the shared JSON error shape', async () => {
  await withServer(async (origin) => {
    const response = await fetch(`${origin}/missing-route`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found: GET /missing-route',
      },
    });
  });
});

test('JSON parser failures reach the shared error handler', async () => {
  await withServer(async (origin) => {
    const response = await fetch(`${origin}/api/savings/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, 'REQUEST_ERROR');
    assert.equal(typeof body.error.message, 'string');
    assert.equal('stack' in body.error, false);
  });
});

test('CORS only grants configured browser origins', async () => {
  await withServer(async (origin) => {
    const allowed = await fetch(`${origin}/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    const localDevPreflight = await fetch(`${origin}/api/welcome-auth/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'authorization,content-type',
      },
    });
    const denied = await fetch(`${origin}/health`, {
      headers: { Origin: 'https://untrusted.example' },
    });

    assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.equal(localDevPreflight.status, 204);
    assert.equal(
      localDevPreflight.headers.get('access-control-allow-origin'),
      'http://localhost:3000'
    );
    assert.match(
      localDevPreflight.headers.get('access-control-allow-headers'),
      /authorization/i
    );
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
  });
});
