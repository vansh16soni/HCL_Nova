const authService = require('../services/authService');

class AuthController {
  async register(req, res) {
    try {
      const { email, password, name } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ success: false, message: 'email, password, and name are required', error: { code: 'VALIDATION_ERROR', message: 'email, password, and name are required' } });
      }
      if (password.length < 8) {
        return res.status(400).json({ success: false, message: 'Password must be at least 8 characters', error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 8 characters' } });
      }
      const result = await authService.register({ email, password, name });
      res.status(201).json({ success: true, message: 'User registered successfully', data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message, error: { code: 'REGISTRATION_FAILED', message: error.message } });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json({ success: true, message: 'Login successful', data: result });
    } catch (error) {
      res.status(401).json({ success: false, message: error.message, error: { code: 'INVALID_CREDENTIALS', message: error.message } });
    }
  }

  async getMe(req, res) {
    try {
      res.json({ success: true, data: req.user });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async refresh(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'refreshToken is required' } });
      const result = await authService.refreshAccessToken(refreshToken);
      res.json({ success: true, message: 'Token refreshed', data: result });
    } catch (error) {
      res.status(401).json({ success: false, error: { code: 'INVALID_REFRESH_TOKEN', message: error.message } });
    }
  }

  async logout(req, res) {
    // Stateless JWT: client discards tokens. Endpoint exists for API-contract completeness (NFR-006).
    res.json({ success: true, message: 'Logged out successfully' });
  }
}

module.exports = new AuthController();
