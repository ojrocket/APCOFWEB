/**
 * Role-based access control middleware factory.
 * Usage: requireRole('admin') or requireRole('approver', 'admin')
 * Must be used AFTER authMiddleware.
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: roles,
        current: req.user.role
      });
    }
    next();
  };
}

// Convenience role checks
const adminOnly = requireRole('admin');
const approverOrAdmin = requireRole('approver', 'admin');
const editorOrAbove = requireRole('editor', 'approver', 'admin');
const editorOrAdmin = requireRole('editor', 'admin');
const anyRole = requireRole('editor', 'approver', 'admin');

module.exports = { requireRole, adminOnly, approverOrAdmin, editorOrAbove, editorOrAdmin, anyRole };
