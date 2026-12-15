const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const WelcomeUser = require('../src/models/WelcomeUser');
const { login } = require('../src/services/WelcomeAuthService');

async function runLoginEmailNormalizationTest() {
  const originalJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'unit-test-secret';
  const originalFindOne = WelcomeUser.findOne;
  const hashedPassword = await bcrypt.hash('correct-password', 10);
  let lookup;

  WelcomeUser.findOne = async (query) => {
    lookup = query;
    return {
      _id: 'login-test-user',
      email: 'merchant@example.com',
      password: hashedPassword,
      deletionStatus: 'ACTIVE',
    };
  };

  try {
    const result = await login('  MERCHANT@Example.com  ', 'correct-password');

    assert.deepEqual(lookup, { email: 'merchant@example.com' });
    assert.equal(result.user.email, 'merchant@example.com');
    assert.ok(result.token);
    console.log('PASS: login normalizes the email before lookup');
  } finally {
    WelcomeUser.findOne = originalFindOne;
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
  }
}

runLoginEmailNormalizationTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
