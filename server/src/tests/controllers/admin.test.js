jest.mock('../../services/admin');

jest.mock('../../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
}));

// Mock Middleware - Admin routes usually require admin role
jest.mock('../../middlewares/auth', () => ({
  authenticate: (req, res, next) => next(),
  requireTenant: (req, res, next) => next(),
  requireAdmin: (req, res, next) => next(), // Bypass role check
}));

const request = require('supertest');
const app = require('../../app');
const AdminService = require('../../services/admin');

describe('Admin Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/admin/stats', () => {
    it('should return stats', async () => {
      AdminService.getSystemStats.mockResolvedValue({ tenants: 10 });
      const res = await request(app).get('/api/admin/stats');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual({ tenants: 10 });
    });

      it('should handle errors', async () => {
          AdminService.getSystemStats.mockRejectedValue(new Error('Fail'));
          const res = await request(app).get('/api/admin/stats');
          expect(res.statusCode).toEqual(500);
      });
  });

  describe('GET /api/admin/tenants', () => {
    it('should list tenants', async () => {
      AdminService.listTenants.mockResolvedValue([]);
      const res = await request(app).get('/api/admin/tenants');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual([]);
    });

    it('should handle errors', async () => {
      AdminService.listTenants.mockRejectedValue(new Error('Fail'));
      const res = await request(app).get('/api/admin/tenants');
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('PATCH /api/admin/tenants/:id/suspend', () => {
    it('should suspend tenant', async () => {
      AdminService.suspendTenant.mockResolvedValue({ status: 'suspended' });
      const res = await request(app).patch('/api/admin/tenants/1/suspend');
      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('suspended');
    });

    it('should return 404 if not found', async () => {
      AdminService.suspendTenant.mockRejectedValue({ status: 404, message: 'Not found' });
      const res = await request(app).patch('/api/admin/tenants/99/suspend');
      expect(res.statusCode).toEqual(404);
    });

    it('should handle internal errors', async () => {
      AdminService.suspendTenant.mockRejectedValue(new Error('Fail'));
      const res = await request(app).patch('/api/admin/tenants/1/suspend');
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('POST /api/admin/promote/:email', () => {
    it('should promote user', async () => {
      AdminService.promoteToSuperAdmin.mockResolvedValue({ message: 'Success' });
      const res = await request(app).post('/api/admin/promote/test@test.com');
      expect(res.statusCode).toEqual(200);
    });

    it('should handle service errors', async () => {
       AdminService.promoteToSuperAdmin.mockRejectedValue({ status: 404, message: 'User not found' });
       const res = await request(app).post('/api/admin/promote/unknown@test.com');
       expect(res.statusCode).toEqual(404);
    });

    it('should handle internal errors', async () => {
       AdminService.promoteToSuperAdmin.mockRejectedValue(new Error('Fail'));
       const res = await request(app).post('/api/admin/promote/test@test.com');
       expect(res.statusCode).toEqual(500);
    });
  });
});
