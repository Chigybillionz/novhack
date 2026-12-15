const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'phase2-integration-test-secret';

const mongoose = require('mongoose');
const { testDatabaseUri } = require('./testDatabase');
const app = require('../src/app');
const WelcomeUser = require('../src/models/WelcomeUser');
const Debtor = require('../src/models/Debtor');
const Transaction = require('../src/models/Transaction');
const Notification = require('../src/models/Notification');
const { signup } = require('../src/services/WelcomeAuthService');

const missingId = '507f1f77bcf86cd799439011';
const protectedRoutes = [
  ['POST', '/api/welcome-auth/setup-pin'],
  ['POST', '/api/welcome-auth/verify-pin'],
  ['GET', '/api/welcome-auth/has-pin'],
  ['GET', '/api/welcome-auth/profile'],
  ['PUT', '/api/welcome-auth/profile-picture'],
  ['PUT', '/api/welcome-auth/profile'],
  ['PUT', '/api/welcome-auth/category'],
  ['PUT', '/api/welcome-auth/email'],
  ['PUT', '/api/welcome-auth/language'],
  ['POST', '/api/welcome-auth/request-deletion'],
  ['POST', '/api/welcome-auth/cancel-deletion'],
  ['GET', '/api/welcome-auth/deletion-status'],
  ['GET', '/api/welcome-auth/profile-metrics'],
  ['POST', '/api/ai/analyze-voice'],
  ['GET', '/api/ai/coach'],
  ['POST', '/api/ai/coach'],
  ['GET', '/api/ai/summary'],
  ['GET', '/api/ai/weekly-summary'],
  ['GET', '/api/transactions/financial-summary'],
  ['GET', '/api/transactions/lookup-merchant'],
  ['POST', '/api/transactions/transfer'],
  ['GET', '/api/transactions'],
  ['POST', '/api/transactions'],
  ['DELETE', '/api/transactions/recent-cash-sales'],
  ['DELETE', `/api/transactions/${missingId}`],
  ['GET', '/api/debtors'],
  ['GET', `/api/debtors/${missingId}`],
  ['POST', '/api/debtors/credit'],
  ['POST', `/api/debtors/${missingId}/repay`],
  ['POST', `/api/debtors/${missingId}/resolve`],
  ['POST', `/api/debtors/${missingId}/remind`],
  ['PATCH', `/api/debtors/${missingId}/phone`],
  ['GET', '/api/notifications/settings'],
  ['PUT', '/api/notifications/settings'],
  ['GET', '/api/notifications'],
  ['GET', '/api/notifications/unread-count'],
  ['PUT', '/api/notifications/read-all'],
  ['PUT', `/api/notifications/${missingId}/read`],
  ['DELETE', `/api/notifications/${missingId}`],
  ['GET', '/api/portability/check-pin'],
  ['POST', '/api/portability/export'],
  ['GET', '/api/portability/history'],
  ['GET', `/api/portability/download/${missingId}`],
  ['GET', '/api/savings/today'],
  ['POST', '/api/savings/confirm'],
  ['GET', '/api/savings/history'],
  ['GET', '/api/savings/stats'],
];

let server;
let origin;
let userA;
let userB;
let debtorA;
let debtorB;
let transactionB;

before(async () => {
  await mongoose.connect(testDatabaseUri);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;

  const suffix = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
  userA = await signup(`Auth Test A ${suffix}`, `auth-a-${suffix}@example.test`, 'TestPassword123!');
  userB = await signup(`Auth Test B ${suffix}`, `auth-b-${suffix}@example.test`, 'TestPassword123!');

  debtorA = await Debtor.create({
    merchantUser: userA.user._id,
    merchantEmail: userA.user.email,
    customerName: 'Owned by A',
    totalOwed: 100,
  });
  debtorB = await Debtor.create({
    merchantUser: userB.user._id,
    merchantEmail: userB.user.email,
    customerName: 'Owned by B',
    totalOwed: 200,
  });
  transactionB = await Transaction.create({
    user: userB.user._id,
    type: 'Income',
    amount: 300,
    category: 'Sales',
    description: 'Owned by B',
  });
});

after(async () => {
  const userIds = [userA?.user._id, userB?.user._id].filter(Boolean);
  if (userIds.length) {
    await Promise.all([
      Transaction.deleteMany({ user: { $in: userIds } }),
      Debtor.deleteMany({ merchantUser: { $in: userIds } }),
      Notification.deleteMany({ user: { $in: userIds } }),
      WelcomeUser.deleteMany({ _id: { $in: userIds } }),
    ]);
  }

  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
});

test('all private API routes reject email-based requests without a JWT', async () => {
  for (const [method, path] of protectedRoutes) {
    const url = new URL(path, origin);
    if (method === 'GET') {
      url.searchParams.set('email', userA.user.email);
    }

    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-User-Email': userA.user.email,
      },
    };
    if (method !== 'GET') {
      options.body = JSON.stringify({ email: userA.user.email, userId: userA.user.id });
    }

    const response = await fetch(url, options);
    assert.equal(response.status, 401, `${method} ${path} should require a bearer token`);
  }
});

test('a JWT cannot access or mutate another user’s debtor or transaction', async () => {
  const headers = {
    Authorization: `Bearer ${userA.token}`,
    'Content-Type': 'application/json',
  };

  const debtorResponse = await fetch(`${origin}/api/debtors/${debtorB._id}`, { headers });
  assert.equal(debtorResponse.status, 404);

  const resolveResponse = await fetch(`${origin}/api/debtors/${debtorB._id}/resolve`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email: userB.user.email, amount: 25 }),
  });
  assert.equal(resolveResponse.status, 404);

  const transactionResponse = await fetch(`${origin}/api/transactions/${transactionB._id}`, {
    method: 'DELETE',
    headers,
  });
  assert.equal(transactionResponse.status, 404);

  const [unchangedDebtor, unchangedTransaction] = await Promise.all([
    Debtor.findById(debtorB._id),
    Transaction.findById(transactionB._id),
  ]);
  assert.equal(unchangedDebtor.totalOwed, 200);
  assert.ok(unchangedTransaction);
});

test('profile endpoints resolve the authenticated user and ignore client identity fields', async () => {
  const headers = {
    Authorization: `Bearer ${userA.token}`,
    'Content-Type': 'application/json',
  };

  const profileResponse = await fetch(
    `${origin}/api/welcome-auth/profile?email=${encodeURIComponent(userB.user.email)}&userId=${userB.user.id}`,
    { headers }
  );
  assert.equal(profileResponse.status, 200);
  const profile = await profileResponse.json();
  assert.equal(profile.user.id, userA.user.id);
  assert.notEqual(profile.user.email, userB.user.email);

  const oldEmailRoute = await fetch(
    `${origin}/api/welcome-auth/profile/${encodeURIComponent(userB.user.email)}`,
    { headers }
  );
  assert.equal(oldEmailRoute.status, 404);

  const updateResponse = await fetch(`${origin}/api/welcome-auth/profile`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      email: userB.user.email,
      userId: userB.user.id,
      businessName: 'Changed by authenticated A',
    }),
  });
  assert.equal(updateResponse.status, 200);
  const updatedProfile = await updateResponse.json();
  assert.equal(updatedProfile.user.id, userA.user.id);

  const [updatedA, unchangedB] = await Promise.all([
    WelcomeUser.findById(userA.user._id),
    WelcomeUser.findById(userB.user._id),
  ]);
  assert.equal(updatedA.businessName, 'Changed by authenticated A');
  assert.equal(unchangedB.businessName, userB.user.businessName);
});

test('debtor lists use the authenticated user rather than the requested email', async () => {
  const response = await fetch(
    `${origin}/api/debtors?email=${encodeURIComponent(userB.user.email)}&userId=${userB.user.id}`,
    { headers: { Authorization: `Bearer ${userA.token}` } }
  );
  assert.equal(response.status, 200);
  const debtors = await response.json();
  assert.deepEqual(debtors.map((debtor) => debtor._id), [debtorA._id.toString()]);
});
