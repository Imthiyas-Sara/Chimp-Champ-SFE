// server/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { isStrongPassword, PASSWORD_MESSAGE } = require('../utils/password');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username must be at most 20 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },

    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },

    highestScores: {
      easy: { type: Number, default: 0, min: 0 },
      medium: { type: Number, default: 0, min: 0 },
      hard: { type: Number, default: 0, min: 0 },
    },

    badge: {
      type: String,
      enum: ['Baby Monkey', 'Explorer Monkey', 'Warrior Monkey', 'Monkey King'],
      default: 'Baby Monkey',
    },

    profileImage: {
      type: String,
      default: '',
    },

    missionsCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Validate the raw password BEFORE hashing.
// pre('validate') runs first, then pre('save') hashes.
userSchema.pre('validate', function (next) {
  if (this.isModified('password') && !isStrongPassword(this.password)) {
    this.invalidate('password', PASSWORD_MESSAGE);
  }
  next();
});

// Async-style hook: Mongoose awaits the returned promise.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.updateBadge = function () {
  if (this.totalPoints >= 10000) this.badge = 'Monkey King';
  else if (this.totalPoints >= 5000) this.badge = 'Warrior Monkey';
  else if (this.totalPoints >= 1000) this.badge = 'Explorer Monkey';
  else this.badge = 'Baby Monkey';
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);