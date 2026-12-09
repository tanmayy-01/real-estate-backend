const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_2026';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '1d';

const hashPassword = async (plainPassword) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(plainPassword, salt);
};

const comparePassword = async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};

const generateToken = (payload, expiresIn = JWT_EXPIRY) => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

const verifyToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};

const generateOtp = (digits = 6) => {
    const min = 10 ** (digits - 1);
    const max = 10 ** digits;
    return String(crypto.randomInt(min, max));
};

function generatePassword() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  
  // Generates a random number between 10000000 and 99999999
  const password = 10000000 + (array[0] % 90000000);
  
  return password.toString();
}

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken,
    generateOtp,
    generatePassword,
};