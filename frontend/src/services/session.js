const SESSION_KEYS = [
  'token',
  'businessName',
  'email',
  'emailChangeStatus',
  'hasPin',
  'profilePicture',
  'location',
  'businessType',
  'category',
];

export const read = (key) => localStorage.getItem(key);
export const write = (key, value) => localStorage.setItem(key, value);
export const remove = (key) => localStorage.removeItem(key);

export function clearSession() {
  SESSION_KEYS.forEach(remove);
}
