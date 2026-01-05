jest.mock('../../models', () => ({
  User: { findOne: jest.fn(), create: jest.fn(), findByPk: jest.fn() },
  Tenant: { create: jest.fn() },
}));
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

const AuthService = require('../../services/auth');
const { User, Tenant } = require('../../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe('Auth Service', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('register', () => {
    it('should throw 409 if user exists', async () => {
       User.findOne.mockResolvedValue({ id: 1 });
       await expect(AuthService.register({ email: 'e', password: 'p', tenantName: 't' }))
         .rejects.toEqual(expect.objectContaining({ status: 409 }));
    });

    it('should register successfully', async () => {
       User.findOne.mockResolvedValue(null);
       Tenant.create.mockResolvedValue({ id: 10 });
       User.create.mockResolvedValue({ id: 1, email: 'e' });
       jwt.sign.mockReturnValue('token');

       const res = await AuthService.register({ email: 'e', password: 'p', tenantName: 't' });
       expect(res).toHaveProperty('token');
       expect(res).toHaveProperty('user');
    });
  });

  describe('login', () => {
      it('should throw 401 if user missing', async () => {
          User.findOne.mockResolvedValue(null);
          await expect(AuthService.login({ email: 'e', password: 'p' }))
             .rejects.toEqual(expect.objectContaining({ status: 401 }));
      });

      it('should throw 401 if password mismatch', async () => {
          User.findOne.mockResolvedValue({ password_hash: 'h' });
          bcrypt.compare.mockResolvedValue(false);
          await expect(AuthService.login({ email: 'e', password: 'p' }))
             .rejects.toEqual(expect.objectContaining({ status: 401 }));
      });

      it('should return token', async () => {
          User.findOne.mockResolvedValue({ password_hash: 'h' });
          bcrypt.compare.mockResolvedValue(true);
          jwt.sign.mockReturnValue('token');
          const res = await AuthService.login({ email: 'e', password: 'p' });
          expect(res.token).toBe('token');
      });
  });

  describe('getUserById', () => {
      it('should return user', async () => {
          User.findByPk.mockResolvedValue({ id: 1 });
          const res = await AuthService.getUserById(1);
          expect(res).toEqual({ id: 1 });
      });

      it('should throw 404 if not found', async () => {
          User.findByPk.mockResolvedValue(null);
          await expect(AuthService.getUserById(1))
             .rejects.toEqual(expect.objectContaining({ status: 404 }));
      });
  });
});
