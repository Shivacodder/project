
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const { jwtSecret, jwtRefreshSecret, accessTokenTTL, refreshTokenTTL } = require('../config/appConfig');

function signAccess(user) {
  return jwt.sign({ sub: user._id, role: user.role }, jwtSecret, { expiresIn: accessTokenTTL });
}
function signRefresh(user) {
  return jwt.sign({ sub: user._id }, jwtRefreshSecret, { expiresIn: refreshTokenTTL });
}

module.exports = {
  /** Register a new user */
  async register(req, res) {
    const schema = Joi.object({
      name: Joi.string().required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      role: Joi.string().valid('Admin', 'Seller', 'Customer').default('Customer'),
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const exists = await User.findOne({ email: value.email });
    if (exists) return res.status(409).json({ success: false, message: 'Email already registered' });
    const user = await User.create(value);
    const accessToken = signAccess(user);
    const refreshToken = signRefresh(user);
    user.refreshToken = refreshToken; await user.save();
    res.status(201).json({ success: true, message: 'Registered', data: { accessToken, refreshToken } });
  },

  /** Login */
  async login(req, res) {
    const schema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const user = await User.findOne({ email: value.email }).select('+password +refreshToken');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const ok = await user.comparePassword(value.password);
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const accessToken = signAccess(user);
    const refreshToken = signRefresh(user);
    user.refreshToken = refreshToken; await user.save();
    res.json({ success: true, message: 'Login successful', data: { accessToken, refreshToken } });
  },

  /** Refresh token */
  async refresh(req, res) {
    const schema = Joi.object({ refreshToken: Joi.string().required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    try {
      const payload = jwt.verify(value.refreshToken, jwtRefreshSecret);
      const user = await User.findById(payload.sub).select('role refreshToken');
      if (!user || user.refreshToken !== value.refreshToken) {
        return res.status(401).json({ success: false, message: 'Invalid refresh token' });
      }
      const accessToken = signAccess(user);
      const newRefresh = signRefresh(user);
      user.refreshToken = newRefresh; await user.save();
      res.json({ success: true, data: { accessToken, refreshToken: newRefresh } });
    } catch (err) {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }
  },

  /** Current user */
  async me(req, res) {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    res.json({ success: true, data: req.user });
  },
};
