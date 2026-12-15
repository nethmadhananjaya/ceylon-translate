const crypto = require('crypto');
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const config = require('../config');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validPassword = (password) => typeof password === 'string' && password.length >= 10 && password.length <= 128;
const publicUser = (user) => ({
  _id: user._id,
  firstname: user.firstname,
  lastname: user.lastname,
  email: user.email,
  age: user.age,
  dob: user.dob,
  role: user.role,
});

const register = async (req, res) => {
  const { firstname, lastname, email, age, dob, password } = req.body;
  if (![firstname, lastname, email].every(v => typeof v === 'string' && v.trim()) || !emailPattern.test(email.trim())) {
    return res.status(400).json({ message: 'Please provide valid first name, last name and email.' });
  }
  if (!validPassword(password)) return res.status(400).json({ message: 'Password must contain between 10 and 128 characters.' });
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ firstname: firstname.trim(), lastname: lastname.trim(), email: normalizedEmail, age, dob, password: await bcrypt.hash(password, 12), role: 'user' });
    return res.status(201).json({ message: 'User registered successfully', user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    console.error('Registration error:', error.message);
    return res.status(500).json({ message: 'Unable to register at this time.' });
  }
};

const adminRegister = async (req, res) => {
  const { firstname, lastname, email, age, dob, password, role } = req.body;
  if (![firstname, lastname, email].every(v => typeof v === 'string' && v.trim()) || !emailPattern.test(email.trim())) return res.status(400).json({ message: 'Please provide valid user details.' });
  if (!validPassword(password)) return res.status(400).json({ message: 'Password must contain between 10 and 128 characters.' });
  if (!['user', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role.' });
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ firstname: firstname.trim(), lastname: lastname.trim(), email: normalizedEmail, age, dob, password: await bcrypt.hash(password, 12), role });
    return res.status(201).json({ message: 'Account created successfully.', user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    console.error('Admin registration error:', error.message);
    return res.status(500).json({ message: 'Unable to create account.' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ message: 'Invalid email or password.' });
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const matches = user && user.password ? await bcrypt.compare(password, user.password) : false;
    if (!matches) return res.status(401).json({ message: 'Invalid email or password.' });
    const token = jwt.sign({ userId: user._id.toString(), tokenVersion: user.tokenVersion || 0 }, config.getJwtSecret(), { algorithm: 'HS256', expiresIn: '2h', issuer: 'ceylon-translate' });
    return res.json({ token, role: user.role, userIdd: user._id.toString() });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Unable to log in at this time.' });
  }
};

const getDetails = async (req, res) => {
  try {
    const targetId = req.user.role === 'admin' && req.body.userId ? req.body.userId : req.user.userId;
    const user = await User.findById(targetId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json(publicUser(user));
  } catch (error) {
    return res.status(400).json({ message: 'Invalid user identifier.' });
  }
};

const updateUser = async (req, res) => {
  const targetId = req.user.role === 'admin' && req.body.userId ? req.body.userId : req.user.userId;
  const { firstname, lastname, age, dob, role } = req.body;
  const updates = {};
  if (firstname !== undefined) updates.firstname = String(firstname).trim();
  if (lastname !== undefined) updates.lastname = String(lastname).trim();
  if (age !== undefined) updates.age = String(age);
  if (dob !== undefined) updates.dob = String(dob);
  if (req.user.role === 'admin' && role !== undefined && ['user', 'admin'].includes(role)) updates.role = role;
  try {
    const user = await User.findByIdAndUpdate(targetId, { $set: updates }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ message: 'User updated successfully.', success: true });
  } catch (error) {
    return res.status(400).json({ message: 'Unable to update user details.' });
  }
};

const deleteUser = async (req, res) => {
  const targetId = req.user.role === 'admin' && req.body.userId ? req.body.userId : req.user.userId;
  if (targetId === req.user.userId && req.user.role === 'admin') {
    const admins = await User.countDocuments({ role: 'admin' });
    if (admins <= 1) return res.status(400).json({ message: 'The last administrator account cannot be deleted.' });
  }
  try {
    const result = await User.findByIdAndDelete(targetId);
    if (!result) return res.status(404).json({ message: 'User not found.' });
    return res.json({ message: 'User deleted successfully.', success: true });
  } catch (error) {
    return res.status(400).json({ message: 'Unable to delete user.' });
  }
};

const checkOldPassword = async (req, res) => {
  const { oldPassword, password } = req.body;
  if (typeof oldPassword !== 'string' || !validPassword(password)) return res.status(400).json({ message: 'Please provide your current password and a new password of at least 10 characters.' });
  try {
    const user = await User.findById(req.user.userId).select('+password');
    if (!user || !user.password || !(await bcrypt.compare(oldPassword, user.password))) return res.status(401).json({ message: 'Current password is incorrect.' });
    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    return res.json({ pass: true });
  } catch (error) {
    console.error('Password update error:', error.message);
    return res.status(500).json({ message: 'Unable to change password.' });
  }
};

const sendVerificationKey = async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!emailPattern.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) return res.status(503).json({ message: 'Password-reset email is not configured.' });
  try {
    const user = await User.findOne({ email });
    // Same response whether the account exists or not, to reduce email enumeration.
    if (!user) return res.json({ message: 'If an account exists for that email, a verification code has been sent.' });
    const code = crypto.randomInt(100000, 1000000).toString();
    user.passwordResetCodeHash = crypto.createHash('sha256').update(code).digest('hex');
    user.passwordResetExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    const transporter = nodemailer.createTransport({ service: 'Gmail', auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } });
    await transporter.sendMail({ from: process.env.MAIL_USER, to: email, subject: 'Ceylon Translate password reset code', text: `Your password reset code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.` });
    return res.json({ message: 'If an account exists for that email, a verification code has been sent.' });
  } catch (error) {
    console.error('Password reset email error:', error.message);
    return res.status(500).json({ message: 'Unable to send the verification email. Please try again later.' });
  }
};

const changePassword = async (req, res) => {
  const { email, password, verificationCode } = req.body;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!emailPattern.test(normalizedEmail) || !validPassword(password) || typeof verificationCode !== 'string' || !/^\d{6}$/.test(verificationCode)) {
    return res.status(400).json({ message: 'Provide a valid email, six-digit verification code and a password of at least 10 characters.' });
  }
  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordResetCodeHash +passwordResetExpiresAt');
    if (!user || !user.passwordResetCodeHash || !user.passwordResetExpiresAt || user.passwordResetExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: 'The verification code is invalid or has expired. Request a new code.' });
    }
    const submittedHash = crypto.createHash('sha256').update(verificationCode).digest('hex');
    const stored = Buffer.from(user.passwordResetCodeHash, 'hex');
    const submitted = Buffer.from(submittedHash, 'hex');
    if (stored.length !== submitted.length || !crypto.timingSafeEqual(stored, submitted)) {
      return res.status(400).json({ message: 'The verification code is invalid or has expired.' });
    }
    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.passwordResetCodeHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
    return res.json({ changed: true, message: 'Password changed successfully. Please log in again.' });
  } catch (error) {
    console.error('Password reset error:', error.message);
    return res.status(500).json({ message: 'Unable to reset password.' });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -passwordResetCodeHash -passwordResetExpiresAt');
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch users.' });
  }
};

module.exports = { register, adminRegister, login, getDetails, updateUser, deleteUser, checkOldPassword, sendVerificationKey, changePassword, getUsers };
