const request = require('supertest');
const app = require('../app');

jest.mock('../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
}));

describe('App Global Tests', () => {
  describe('CORS and Headers', () => {
    it('should allow allowed origins', async () => {
      const res = await request(app)
        .options('/api/health')
        .set('Origin', 'http://localhost:5173');
      expect(res.statusCode).not.toEqual(404);

      expect(res.headers['access-control-allow-origin']).toEqual('http://localhost:5173');
    });

    it('should allow localhost origin', async () => {
      const res = await request(app)
        .options('/api/health')
        .set('Origin', 'http://localhost:3000');
      expect(res.statusCode).not.toEqual(404);
    });

    it('should allow requests with no origin', async () => {
      const res = await request(app).options('/api/health');

      expect(res.statusCode).not.toEqual(404);
    });

    it('should block disallowed origins', async () => {
      const res = await request(app)
        .options('/api/health')
        .set('Origin', 'http://evil.com');
      expect(res.statusCode).toEqual(500);

    });

    it('should set security headers (Helmet)', async () => {
      const res = await request(app).get('/api/health'); // assume any route hits helmet
      expect(res.headers['content-security-policy']).toBeDefined();

    });
  });

  describe('Global Error Handler', () => {
    it('should handle 404 for unknown routes', async () => {
      const res = await request(app).get('/api/unknown/route');
      expect(res.statusCode).toEqual(404);
    });



  });

  describe('Static Files', () => {
    it('should return 404 for non-existent static file', async () => {
      const res = await request(app).get('/non-existent-file.css');
      expect(res.statusCode).toEqual(404);
    });

    it('should set cross-origin headers on static assets', async () => {
      const fs = require('fs');
      const path = require('path');
      const publicDir = path.join(__dirname, '../public');
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
      fs.writeFileSync(path.join(publicDir, 'test.txt'), 'content');

      const res = await request(app).get('/test.txt');


      fs.unlinkSync(path.join(publicDir, 'test.txt'));


      expect(res.headers['access-control-allow-origin']).toBe('*');
      expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
    });
  });
});
