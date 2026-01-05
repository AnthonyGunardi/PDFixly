jest.mock('../../services/export');

jest.mock('../../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
}));

// Mock Middleware - Export might not strictly require auth in this specific stub, but we assume app usage
jest.mock('../../middlewares/auth', () => ({
  authenticate: (req, res, next) => next(),
  requireTenant: (req, res, next) => next(),
  requireAdmin: (req, res, next) => next(),
}));

const request = require('supertest');
const app = require('../../app');
const ExportService = require('../../services/export');

describe('Export Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/export', () => {
    it('should return downloadable PDF', async () => {
      const pdfBuffer = Buffer.from('PDF CONTENT');
      ExportService.processExport.mockResolvedValue(pdfBuffer);

      const res = await request(app)
        .post('/api/export')
        .attach('file', Buffer.from('raw'), 'doc.pdf')
        .field('instructions', '[]');

      expect(res.statusCode).toEqual(200);
      expect(res.headers['content-type']).toContain('application/json');
      expect(res.body.base64).toEqual(pdfBuffer.toString('base64'));
      expect(ExportService.processExport).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      ExportService.processExport.mockRejectedValue({ status: 400, message: 'Bad Request' });

      const res = await request(app)
        .post('/api/export')
        .attach('file', Buffer.from('raw'), 'doc.pdf')
        .field('instructions', '[]');

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toEqual('Bad Request');
    });

    it('should return 500 if error has no status', async () => {
      const ExportController = require('../../controllers/export');
      ExportService.processExport.mockRejectedValue(new Error('Internal Error'));

      const req = { files: { file: {} }, body: { instructions: [] } };
      const res = {
        setHeader: jest.fn(),
        end: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      await ExportController.exportPdf(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal Error' });
    });

    it('should handle missing files object (null branch)', async () => {
      const ExportController = require('../../controllers/export');
      const req = { files: null, body: { instructions: [] } };
      const res = {

        setHeader: jest.fn(),
        end: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };

      ExportService.processExport.mockResolvedValue(Buffer.from(''));

      await ExportController.exportPdf(req, res);
      expect(ExportService.processExport).toHaveBeenCalledWith(undefined, [], undefined);

    });
  });
});
