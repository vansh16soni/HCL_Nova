const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Profile = require('../models/Profile');

class AuthService {
  async register(userData) {
    const { email, password, name } = userData;

    const existingUser = await User.findOne({ email });
    if (existingUser) throw new Error('User already exists');

    const user = new User({ email, passwordHash: password, name });
    await user.save();

    const profile = new Profile({ userId: user._id, goal: '', targetJob: '' });
    await profile.save();

    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
      refreshToken,
      profile,
    };
  }

  async login(email, password) {
    const user = await User.findOne({ email });
    if (!user) throw new Error('Invalid credentials');

    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new Error('Invalid credentials');

    user.lastLogin = new Date();
    await user.save();

    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken(user);
    const profile = await Profile.findOne({ userId: user._id });

    return { user: this.sanitizeUser(user), token, refreshToken, profile };
  }

  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
  }

  generateRefreshToken(user) {
    return jwt.sign(
      { id: user._id, type: 'refresh' },
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
    );
  }

  async refreshAccessToken(refreshToken) {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    if (decoded.type !== 'refresh') throw new Error('Invalid refresh token');
    const user = await User.findById(decoded.id);
    if (!user) throw new Error('User not found');
    return { token: this.generateToken(user), refreshToken: this.generateRefreshToken(user) };
  }

  verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
  }

  sanitizeUser(user) {
    return {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}

module.exports = new AuthService();
