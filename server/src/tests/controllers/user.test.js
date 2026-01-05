jest.mock('../../services/user');

jest.mock('../../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
}));

jest.mock('../../middlewares/auth', () => ({

  authenticate: (req, res, next) => {
    req.user = { id: 1, tenantId: 10, email: 'test@example.com', role: 'admin' };
    next();
  },
  requireTenant: (req, res, next) => next(),
  requireAdmin: (req, res, next) => next(),
}));

const request = require('supertest');
const app = require('../../app');
const UserService = require('../../services/user');

describe('User Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/users', () => {
    it('should return list of users', async () => {
      UserService.getUsersByTenant.mockResolvedValue([{ id: 2, email: 'user@test.com' }]);
      
      const res = await request(app).get('/api/users');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveLength(1);
      expect(UserService.getUsersByTenant).toHaveBeenCalledWith(10);
    });

    it('should handle service errors', async () => {
      UserService.getUsersByTenant.mockRejectedValue({ status: 500, message: 'DB Error' });
      
      const res = await request(app).get('/api/users');
      expect(res.statusCode).toEqual(500);
    });

    it('should handle internal errors', async () => {
      UserService.getUsersByTenant.mockRejectedValue(new Error('fail'));
      const res = await request(app).get('/api/users');
      expect(res.statusCode).toEqual(500);
    });

    it('should handle known errors', async () => {
        UserService.getUsersByTenant.mockRejectedValue({ status: 400 });
        const res = await request(app).get('/api/users');
        expect(res.statusCode).toEqual(400);
    });
  });

  describe('POST /api/users', () => {
    it('should create user successfully', async () => {
      UserService.createUser.mockResolvedValue({ id: 3, email: 'new@test.com' });
      
      const res = await request(app)
        .post('/api/users')
        .send({ email: 'new@test.com', password: 'pw', role: 'member' });
      
      expect(res.statusCode).toEqual(201);
      expect(UserService.createUser).toHaveBeenCalled();
    });

    it('should return 400 for missing fields', async () => {
      const res = await request(app).post('/api/users').send({ email: 'test@test.com' });
      expect(res.statusCode).toEqual(400);
    });

    it('should handle service errors', async () => {
      UserService.createUser.mockRejectedValue({ status: 409, message: 'exists' });
      const res = await request(app).post('/api/users').send({ email: 'e', password: 'p' });
      expect(res.statusCode).toEqual(409);
    });

     it('should handle internal errors', async () => {
      UserService.createUser.mockRejectedValue(new Error('fail'));
      const res = await request(app).post('/api/users').send({ email: 'e', password: 'p' });
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete user', async () => {
      UserService.deleteUser.mockResolvedValue();
      
      const res = await request(app).delete('/api/users/5');
      expect(res.statusCode).toEqual(204);
      expect(UserService.deleteUser).toHaveBeenCalledWith('5', 10, 1);
    });

    it('should return 400 if deleting self', async () => {
      UserService.deleteUser.mockRejectedValue({ status: 400, message: 'Cannot delete yourself' });
      const res = await request(app).delete('/api/users/1');
      expect(res.statusCode).toEqual(400);
    });
    
    it('should handle service errors', async () => {
       UserService.deleteUser.mockRejectedValue({ status: 404 });
       const res = await request(app).delete('/api/users/9');
       expect(res.statusCode).toEqual(404);
    });

    it('should handle internal errors', async () => {
       UserService.deleteUser.mockRejectedValue(new Error('fail'));
       const res = await request(app).delete('/api/users/9');
       expect(res.statusCode).toEqual(500);
    });
  });
});
