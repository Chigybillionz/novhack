const { spawnSync } = require('node:child_process');
const path = require('node:path');

try {
  require('../tests/testDatabase');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const tests = [
  'test_credit_reminders.js',
  'test_credit_resolution.js',
  'test_deletion.js',
  'test_portability.js',
  'test_profile_metrics.js',
  'test_authz_integration.js',
];

for (const testFile of tests) {
  const result = spawnSync(
    process.execPath,
    [path.resolve(__dirname, '../tests', testFile)],
    { stdio: 'inherit', env: process.env }
  );

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}
