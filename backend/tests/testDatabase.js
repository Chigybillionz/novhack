const testDatabaseUri = process.env.MONGO_URI_TEST;

if (!testDatabaseUri) {
  throw new Error('Database integration tests require MONGO_URI_TEST; MONGO_URI is never used.');
}

let databaseName;
try {
  databaseName = decodeURIComponent(new URL(testDatabaseUri).pathname.replace(/^\/+/, ''));
} catch {
  throw new Error('MONGO_URI_TEST must be a valid MongoDB connection URI.');
}

if (!databaseName.endsWith('_test')) {
  throw new Error('Database integration tests require a database name ending in _test.');
}

module.exports = { testDatabaseUri };
