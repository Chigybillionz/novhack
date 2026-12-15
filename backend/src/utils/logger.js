const sensitiveKey = /authorization|token|secret|password|pin|otp|email|verification.?code|reset.?code/i;

function sanitizeString(value) {
  return String(value)
    .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redacted-token]')
    .replace(/\b[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]')
    .replace(/\b(access[_-]?token|refresh[_-]?token|token|api[_-]?key)\b\s*[:=]\s*[^,\s;]+/gi, '$1=[redacted]')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[redacted-token]')
    .replace(/\b(pin|otp|verification code|reset code)\b(\s*(?:is|=|:)?\s*)\d{4,8}\b/gi, '$1$2[redacted]')
    .replace(/\b\d{4,8}\b/g, '[redacted-number]');
}

function sanitizeValue(value, key = '', seen = new WeakSet()) {
  if (sensitiveKey.test(key)) {
    return '[redacted]';
  }
  if (value instanceof Error) {
    return `${value.name}: ${sanitizeString(value.message)}`;
  }
  if (typeof value === 'string') {
    return sanitizeString(value);
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1000 && value <= 99999999) {
    return '[redacted-number]';
  }
  if (value && typeof value === 'object') {
    if (seen.has(value)) {
      return '[circular]';
    }
    seen.add(value);
    if (Array.isArray(value)) {
      return value.map((item) => sanitizeValue(item, '', seen));
    }
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        sanitizeValue(entryValue, entryKey, seen),
      ])
    );
  }
  return value;
}

function log(level, message, ...args) {
  if (process.env.NODE_ENV === 'test' || process.env.NODE_TEST_CONTEXT) {
    return;
  }

  const safeMessage = sanitizeString(message);
  const safeArgs = args.map((arg) => sanitizeValue(arg));
  const output = [safeMessage, ...safeArgs].map((value) => (
    typeof value === 'string' ? value : JSON.stringify(value)
  )).join(' ');

  if (level === 'error') {
    console.error(`[${level}] ${output}`);
  } else if (level === 'warn') {
    console.warn(`[${level}] ${output}`);
  } else {
    console.log(`[${level}] ${output}`);
  }
}

module.exports = {
  info: (message, ...args) => log('info', message, ...args),
  warn: (message, ...args) => log('warn', message, ...args),
  error: (message, ...args) => log('error', message, ...args),
};
