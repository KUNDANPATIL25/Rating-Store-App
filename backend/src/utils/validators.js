// Validation rules exactly as specified in the requirements doc

const validateName = (name) => {
  if (typeof name !== 'string') return 'Name is required.';
  const len = name.trim().length;
  if (len < 20 || len > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  return null;
};

const validateAddress = (address) => {
  if (address === undefined || address === null) return null; // optional field
  if (typeof address !== 'string') return 'Address must be text.';
  if (address.length > 400) {
    return 'Address must not exceed 400 characters.';
  }
  return null;
};

const validateEmail = (email) => {
  if (typeof email !== 'string') return 'Email is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please provide a valid email address.';
  }
  return null;
};

const validatePassword = (password) => {
  if (typeof password !== 'string') return 'Password is required.';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=~`[\];'/\\]/.test(password)) {
    return 'Password must include at least one special character.';
  }
  return null;
};

const validateRating = (rating) => {
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5.';
  }
  return null;
};

module.exports = {
  validateName,
  validateAddress,
  validateEmail,
  validatePassword,
  validateRating,
};
