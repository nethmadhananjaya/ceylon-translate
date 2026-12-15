const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  googleid: String,
  firstname: { type: String, required: true, trim: true, maxlength: 80 },
  lastname: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
  age: { type: String },
  dob: { type: String },
  password: { type: String, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
  tokenVersion: { type: Number, default: 0 },
  passwordResetCodeHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
