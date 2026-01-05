jest.mock('../../services/document');


jest.mock('../../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
}));

const request = require('supertest');
const app = require('../../app');
const DocumentService = require('../../services/document');
const GeminiService = require('../../services/gemini');

jest.mock('../../services/gemini');

jest.mock('../../middlewares/auth', () => ({

  authenticate: (req, res, next) => {
    req.user = { id: 1, tenantId: 10 };
    next();
  },
  requireTenant: (req, res, next) => next(),
  requireAdmin: (req, res, next) => next(),
}));

const fs = require('fs');

describe('Document Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('POST /upload', () => {
    it('should return 400 if no file', async () => {
      const res = await request(app).post('/api/documents/upload');
      expect(res.statusCode).toEqual(400);
    });

    it('should upload successfully', async () => {
      DocumentService.uploadDocument.mockResolvedValue({ id: 1 });
      const res = await request(app).post('/api/documents/upload').attach('file', Buffer.from('d'), 'f.pdf');
      expect(res.statusCode).toEqual(201);
    });

    it('should handle service errors', async () => {
      DocumentService.uploadDocument.mockRejectedValue({ status: 403, message: 'Quota' });
      const res = await request(app).post('/api/documents/upload').attach('file', Buffer.from('d'), 'f.pdf');
      expect(res.statusCode).toEqual(403);
    });

    it('should handle internal errors', async () => {
      DocumentService.uploadDocument.mockRejectedValue(new Error('Fail'));
      const res = await request(app).post('/api/documents/upload').attach('file', Buffer.from('d'), 'f.pdf');
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('GET /', () => {
    it('should list docs', async () => {
      DocumentService.listDocuments.mockResolvedValue([]);
      const res = await request(app).get('/api/documents');
      expect(res.statusCode).toEqual(200);
    });

    it('should handle error', async () => {
      DocumentService.listDocuments.mockRejectedValue(new Error('Fail'));
      const res = await request(app).get('/api/documents');
      expect(res.statusCode).toEqual(500);
    });

    it('should handle known errors', async () => {
      DocumentService.listDocuments.mockRejectedValue({ status: 400 });
      const res = await request(app).get('/api/documents');
      expect(res.statusCode).toEqual(400);
    });
  });

  describe('GET /:id', () => {
    it('should get doc', async () => {
      DocumentService.getDocument.mockResolvedValue({});
      const res = await request(app).get('/api/documents/1');
      expect(res.statusCode).toEqual(200);
    });

    it('should handle error', async () => {
      DocumentService.getDocument.mockRejectedValue(new Error('Fail'));
      const res = await request(app).get('/api/documents/1');
      expect(res.statusCode).toEqual(500);
    });

    it('should handle known errors', async () => {
      DocumentService.getDocument.mockRejectedValue({ status: 404 });
      const res = await request(app).get('/api/documents/1');
      expect(res.statusCode).toEqual(404);
    });
  });

  describe('DELETE /:id', () => {
    it('should delete doc', async () => {
      DocumentService.deleteDocument.mockResolvedValue();
      const res = await request(app).delete('/api/documents/1');
      expect(res.statusCode).toEqual(204);
    });

    it('should handle error', async () => {
      DocumentService.deleteDocument.mockRejectedValue(new Error('Fail'));
      const res = await request(app).delete('/api/documents/1');
      expect(res.statusCode).toEqual(500);
    });

    it('should handle known errors', async () => {
      DocumentService.deleteDocument.mockRejectedValue({ status: 404 });
      const res = await request(app).delete('/api/documents/1');
      expect(res.statusCode).toEqual(404);
    });
  });

  describe('GET /:id/download', () => {
    it('should download', async () => {
      DocumentService.getDownloadPath.mockResolvedValue({ path: __filename, title: 'file.js' });
      const res = await request(app).get('/api/documents/1/download');
      expect(res.statusCode).toEqual(200);
    });

    it('should handle errors', async () => {
      DocumentService.getDownloadPath.mockRejectedValue({ status: 404, message: 'Missing' });
      const res = await request(app).get('/api/documents/1/download');
      expect(res.statusCode).toEqual(404);
    });

    it('should handle internal errors', async () => {
      DocumentService.getDownloadPath.mockRejectedValue(new Error('Fail'));
      const res = await request(app).get('/api/documents/1/download');
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('POST /:id/rpc/data', () => {
    it('should return base64 content', async () => {
      DocumentService.getDownloadPath.mockResolvedValue({ path: 'test.pdf' });
      const readFileSpy = jest.spyOn(fs.promises, 'readFile').mockResolvedValue(Buffer.from('content'));

      const res = await request(app).post('/api/documents/1/rpc/data');
      expect(res.statusCode).toEqual(200);
      expect(res.body.base64).toBe(Buffer.from('content').toString('base64'));
    });

    it('should handle service errors', async () => {
      DocumentService.getDownloadPath.mockRejectedValue({ status: 404 });
      const res = await request(app).post('/api/documents/1/rpc/data');
      expect(res.statusCode).toEqual(404);
    });

    it('should handle fs errors', async () => {
      DocumentService.getDownloadPath.mockResolvedValue({ path: 'test.pdf' });
      jest.spyOn(fs.promises, 'readFile').mockRejectedValue(new Error('Fail'));

      const res = await request(app).post('/api/documents/1/rpc/data');
      expect(res.statusCode).toEqual(500);
    });
  });

  describe('POST /:id/detect-fonts', () => {
    it('should return detected fonts', async () => {
      DocumentService.getDownloadPath.mockResolvedValue({ path: 'test.pdf' });
      GeminiService.detectFonts.mockResolvedValue({ fonts: [], message: 'Success' });

      const res = await request(app).post('/api/documents/1/detect-fonts');
      expect(res.statusCode).toEqual(200);
      expect(res.body.message).toBe('Success');
    });

    it('should handle service errors', async () => {
      DocumentService.getDownloadPath.mockRejectedValue({ status: 404, message: 'Not Found' });
      const res = await request(app).post('/api/documents/1/detect-fonts');
      expect(res.statusCode).toEqual(404);
    });

    it('should handle ai service errors', async () => {
      DocumentService.getDownloadPath.mockResolvedValue({ path: 'test.pdf' });
      GeminiService.detectFonts.mockRejectedValue(new Error('AI Failed'));

      const res = await request(app).post('/api/documents/1/detect-fonts');
      expect(res.statusCode).toEqual(500);
    });
  });
});
