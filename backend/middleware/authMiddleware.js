const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/authHelper');
const authService = require('../services/authService');

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const decoded = verifyToken(match[1]);
    if (!decoded) {
      throw new AppError('Invalid or expired session token. Please log in again.', 401);
    }

    const user = await authService.resolveUserFromTokenPayload(decoded);
    if (!user) {
      throw new AppError('Account not found or inactive. Please log in again.', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Forbidden: ${req.user.role} role does not have permission for this action.`,
          403
        )
      );
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
