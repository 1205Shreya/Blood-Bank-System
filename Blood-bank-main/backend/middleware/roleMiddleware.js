/**
 * middleware/roleMiddleware.js — Role-based access control
 */
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user)
    return res.status(401).json({ success: false, message: 'Authentication required.' });

  // ── Role Hierarchy Logic ───────────────────────────────────────────
  // If 'admin' is required, also allow 'staff' (for this project)
  const allowedRoles = [...roles];
  if (roles.includes('admin') && !allowedRoles.includes('staff'))
    allowedRoles.push('staff');
  // ──────────────────────────────────────────────────────────────────

  if (!allowedRoles.includes(req.user.role))
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role(s): ${roles.join(', ')}.`
    });

  next();
};
