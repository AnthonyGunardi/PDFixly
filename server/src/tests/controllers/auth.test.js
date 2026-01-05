jest.mock('../../services/auth');
jest.mock('../../utils/logger', () => ({ error: jest.fn(), warn: jest.fn(), info: jest.fn() }));

// Assume middlewares/auth is working or mocked globally if needed, for register/login it's mostly open.
// For getMe it needs auth.
jest.mock('../../middlewares/auth', () => ({
  authenticate: (req, res, next) => { req.user = { id: 1 }; next(); },
  requireTenant: (req, res, next) => next(),
  requireAdmin: (req, res, next) => next(),
}));

const request = require('supertest');
const app = require('../../app');
const AuthService = require('../../services/auth');

describe('Auth Controller', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  describe('POST /register', () => {
      it('should return 400 if validation fails', async () => {
         const res = await request(app).post('/api/auth/register').send({});
         expect(res.statusCode).toEqual(400); 
      });

      it('should register', async () => {
         AuthService.register.mockResolvedValue({ token: 't' });
         const res = await request(app).post('/api/auth/register').send({ email: 'e', password: 'p', tenantName: 't' });
         expect(res.statusCode).toEqual(201);
      });

      it('should handle service error', async () => {
          AuthService.register.mockRejectedValue({ status: 409 });
          const res = await request(app).post('/api/auth/register').send({ email: 'e', password: 'p', tenantName: 't' });
          expect(res.statusCode).toEqual(409);
      });

      it('should handle internal errors', async () => {
        AuthService.register.mockRejectedValue(new Error('fail'));
        const res = await request(app).post('/api/auth/register').send({ email: 'e', password: 'p', tenantName: 't' });
        expect(res.statusCode).toEqual(500);
      });
  });

  describe('POST /login', () => {
      it('should return 400 if invalid body', async () => {
          const res = await request(app).post('/api/auth/login').send({});
          expect(res.statusCode).toEqual(400);
      });

      it('should login', async () => {
          AuthService.login.mockResolvedValue({ token: 't' });
          const res = await request(app).post('/api/auth/login').send({ email: 'e', password: 'p' });
          expect(res.statusCode).toEqual(200);
      });

      it('should handle service errors', async () => {
        AuthService.login.mockRejectedValue({ status: 401, message: 'Invalid credentials' });
        const res = await request(app).post('/api/auth/login').send({ email: 'e', password: 'p' });
        expect(res.statusCode).toEqual(401);
      });

      it('should handle internal errors', async () => {
        AuthService.login.mockRejectedValue(new Error('fail'));
        const res = await request(app).post('/api/auth/login').send({ email: 'e', password: 'p' });
        expect(res.statusCode).toEqual(500);
      });
  });

  describe('GET /me', () => {
      it('should return user', async () => {
          AuthService.getUserById.mockResolvedValue({ id: 1 });
          const res = await request(app).get('/api/auth/me');
          expect(res.statusCode).toEqual(200);
      });

      it('should handle error', async () => {
           AuthService.getUserById.mockRejectedValue(new Error('fail'));
           const res = await request(app).get('/api/auth/me');
           expect(res.statusCode).toEqual(500);
      });

      it('should handle service error with status', async () => {
        AuthService.getUserById.mockRejectedValue({ status: 404, message: 'Not found' });
        const res = await request(app).get('/api/auth/me');
        expect(res.statusCode).toEqual(404);
        expect(res.body.error).toEqual('Not found');
      });
  });
});
