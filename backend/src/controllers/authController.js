const bcrypt = require('bcryptjs');
const { findUserByUsername, findUserById } = require('../models/authModel');
const { updateOwnerAccount } = require('../models/userModel');
const { createToken } = require('../utils/helpers');
const { httpError } = require('../utils/errorHandler');

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) throw httpError('Username and password are required');
  const user = await findUserByUsername(String(username).trim());
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw httpError('Invalid username or password', 401);
  res.json({
    token: createToken(user),
    user: { id: user.id, fullName: user.full_name, username: user.username, role: user.role, storeId: user.store_id }
  });
}

async function updateAccount(req, res) {
  const { username, currentPassword, newPassword } = req.body || {};
  const normalizedUsername = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(normalizedUsername)) {
    throw httpError('Username must be 3-40 characters and use letters, numbers, dots, underscores, or hyphens');
  }
  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw httpError('Current password is required');
  }

  const user = await findUserById(req.user.id);
  if (!user || user.role !== 'OWNER') throw httpError('Owner account not found', 404);
  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    throw httpError('Current password is incorrect');
  }

  let passwordHash = null;
  if (newPassword !== undefined && newPassword !== null && newPassword !== '') {
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      throw httpError('New password must be at least 8 characters');
    }
    passwordHash = await bcrypt.hash(newPassword, 12);
  }

  const updatedUser = await updateOwnerAccount({
    id: user.id,
    username: normalizedUsername,
    passwordHash
  });
  if (!updatedUser) throw httpError('Owner account not found', 404);

  res.json({
    token: createToken(updatedUser),
    user: {
      id: updatedUser.id,
      fullName: updatedUser.full_name,
      username: updatedUser.username,
      role: updatedUser.role,
      storeId: updatedUser.store_id
    }
  });
}

module.exports = { login, updateAccount };
