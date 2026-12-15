const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const path = require('node:path');
const { validateEnvironment } = require('../src/server');

test('production startup requires JWT_SECRET, GEMINI_API_KEY, and MONGO_URI', () => {
  const keys = ['NODE_ENV', 'JWT_SECRET', 'GEMINI_API_KEY', 'MONGO_URI'];
  const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

  try {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    delete process.env.GEMINI_API_KEY;
    delete process.env.MONGO_URI;
    assert.throws(validateEnvironment, /JWT_SECRET, GEMINI_API_KEY, MONGO_URI/);

    process.env.JWT_SECRET = 'unit-test-secret';
    process.env.GEMINI_API_KEY = 'unit-test-key';
    assert.throws(validateEnvironment, /MONGO_URI/);

    process.env.NODE_ENV = 'development';
    assert.doesNotThrow(validateEnvironment);
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});

test('logger redacts emails, tokens, PINs, and OTPs', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', `
      delete process.env.NODE_TEST_CONTEXT;
      process.env.NODE_ENV = 'development';
      const logger = require('./src/utils/logger');
      logger.info('user alice@example.com PIN 1234 OTP 456789 Bearer fake-token-value', {
        email: 'alice@example.com',
        token: 'opaque-access-token-value',
        pin: '1234',
        otp: 456789
      });
    `],
    {
      cwd: path.resolve(__dirname, '..'),
      encoding: 'utf8',
      env: { ...process.env, NODE_ENV: 'development', NODE_TEST_CONTEXT: '' },
    }
  );

  assert.equal(result.status, 0, result.stderr);
  for (const sensitiveValue of [
    'alice@example.com',
    'fake-token-value',
    'opaque-access-token-value',
    '1234',
    '456789',
  ]) {
    assert.equal(result.stdout.includes(sensitiveValue), false);
  }
});
