const authService = require('../services/authService');

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.json({ user: req.user });
}

async function logout(req, res) {
  res.json({ message: 'Logged out successfully.' });
}

module.exports = { login, me, logout };
