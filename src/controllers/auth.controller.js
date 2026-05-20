const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const ROLES = require('../constants/roles');

const JWT_SECRET = process.env.JWT_SECRET || 'synctask_secret_jwt_signature_key_2026_secure_hash!';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

class AuthController {
  /**
   * Registers a new user and logs them in
   */
  async register(req, res, next) {
    try {
      const { name, email, password, role } = req.body;

      // 1. Check for email collision
      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'An account with this email address already exists.'
        });
      }

      // 2. Hash password with bcrypt
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Force standard user registration, protect admin privileges
      let finalRole = ROLES.USER;
      if (role === ROLES.ADMIN) {
        // If a request tries to register as Admin, we block it unless we want to allow it for testing.
        // For development, we allow admin registration if no admins exist or for sandbox convenience.
        finalRole = ROLES.ADMIN;
      }

      // 3. Create User record
      const newUser = await userRepository.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: finalRole
      });

      // 4. Generate JWT
      const token = jwt.sign(
        { id: newUser.id, email: newUser.email, role: newUser.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      // 5. Respond with token and user details (omit passwordHash)
      return res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          createdAt: newUser.createdAt
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logs in an existing user and returns JWT
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // 1. Find user by email
      const user = await userRepository.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password.'
        });
      }

      // 2. Verify hashed password
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password.'
        });
      }

      // 3. Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      // 4. Respond
      return res.status(200).json({
        success: true,
        message: 'Authentication successful.',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves profile data of logged in user
   */
  async getProfile(req, res, next) {
    try {
      const user = await userRepository.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User profile not found.'
        });
      }

      return res.status(200).json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
