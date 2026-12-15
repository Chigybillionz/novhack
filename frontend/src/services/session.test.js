import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearSession, read, remove, write } from './session.js';

const storage = new Map();
globalThis.localStorage = {
  getItem(key) {
    return storage.has(key) ? storage.get(key) : null;
  },
  setItem(key, value) {
    storage.set(key, String(value));
  },
  removeItem(key) {
    storage.delete(key);
  },
};

test('session helpers read, write, and remove stored values', () => {
  write('token', 'jwt-value');
  assert.equal(read('token'), 'jwt-value');
  remove('token');
  assert.equal(read('token'), null);
});

test('clearing a session preserves language and interface preferences', () => {
  write('token', 'jwt-value');
  write('email', 'merchant@example.test');
  write('appLanguage', 'English');
  write('stockpile_wallet_hidden', 'true');

  clearSession();

  assert.equal(read('token'), null);
  assert.equal(read('email'), null);
  assert.equal(read('appLanguage'), 'English');
  assert.equal(read('stockpile_wallet_hidden'), 'true');
});
