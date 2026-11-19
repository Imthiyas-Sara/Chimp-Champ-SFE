// server/utils/password.js

function isStrongPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;      // at least one uppercase
  if (!/[a-z]/.test(password)) return false;      // at least one lowercase
  if (!/[0-9]/.test(password)) return false;      // at least one digit
  if (!/[^A-Za-z0-9]/.test(password)) return false; // at least one symbol
  return true;
}

const PASSWORD_MESSAGE =
  'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one digit, and one symbol';

module.exports = { isStrongPassword, PASSWORD_MESSAGE };