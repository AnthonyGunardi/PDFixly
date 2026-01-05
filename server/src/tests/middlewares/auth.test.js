const { authenticate, requireTenant, requireAdmin } = require('../../middlewares/auth');
const jwt = require('jsonwebtoken');

jest.mock('jsonwebtoken');

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { headers: {}, user: null };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should return 401 if no auth header', () => {
      authenticate(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'No token provided' });
    });

    it('should return 401 if malformed token', () => {
      req.headers.authorization = 'Bearer';
      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should return 401 if invalid token', () => {
      req.headers.authorization = 'Bearer invalid';
      jwt.verify.mockImplementation(() => { throw new Error('Invalid'); });
      authenticate(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should call next if valid token', () => {
      req.headers.authorization = 'Bearer valid';
      jwt.verify.mockReturnValue({ id: 1 });
      authenticate(req, res, next);
      expect(req.user).toEqual({ id: 1 });
      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireTenant', () => {
    it('should return 403 if no user or tenantId', () => {
      requireTenant(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should call next if tenantId present', () => {
      req.user = { tenantId: 1 };
      requireTenant(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireAdmin', () => {
    it('should return 403 if not super_admin', () => {
      req.user = { role: 'member' };
      requireAdmin(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should call next if super_admin', () => {
      req.user = { role: 'super_admin' };
      requireAdmin(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });
});
