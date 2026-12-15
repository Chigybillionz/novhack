const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const WelcomeUser = require('../src/models/WelcomeUser');
const { verifyTradePin, hasTradePin } = require('../src/services/WelcomeAuthService');

async function runTradePinIdentityTest() {
  const originalFindById = WelcomeUser.findById;
  const storedPin = await bcrypt.hash('2468', 10);
  const userIds = [];

  WelcomeUser.findById = async (userId) => {
    userIds.push(userId);
    return { tradePin: storedPin };
  };

  try {
    assert.equal(await verifyTradePin('authenticated-user-id', '2468'), true);
    assert.equal(await hasTradePin('authenticated-user-id'), true);
    assert.deepEqual(userIds, ['authenticated-user-id', 'authenticated-user-id']);
    console.log('PASS: trade PIN checks use the authenticated user id');
  } finally {
    WelcomeUser.findById = originalFindById;
  }
}

runTradePinIdentityTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
