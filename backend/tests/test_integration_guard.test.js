const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');

const backendRoot = path.resolve(__dirname, '..');

test('integration tests ignore MONGO_URI and require MONGO_URI_TEST', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "require('./tests/testDatabase')"],
    {
      cwd: backendRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        MONGO_URI: 'mongodb://localhost:27017/marketpulse_test',
        MONGO_URI_TEST: '',
      },
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /require MONGO_URI_TEST/);
});

test('integration tests reject a database without the _test suffix', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "require('./tests/testDatabase')"],
    {
      cwd: backendRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        MONGO_URI_TEST: 'mongodb://localhost:27017/marketpulse',
      },
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /database name ending in _test/);
});
