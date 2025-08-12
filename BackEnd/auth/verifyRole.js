function verifyRole(req, res, next) {
  if (req.type !== 'Admin') {
    return res.status(403).json({ message: 'Forbidden: Admins only' });
  }
  next();
}

module.exports = verifyRole;