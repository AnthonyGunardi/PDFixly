const FontController = require('../../controllers/font');
const FontService = require('../../services/font');

// Mock Service and Logger
jest.mock('../../services/font');
jest.mock('../../utils/logger', () => ({ error: jest.fn(), info: jest.fn() }));

describe('Font Controller Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      user: { id: 1, tenantId: 10 },
      files: {},
      params: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
    };
  });

  describe('uploadFont', () => {
    it('should return 400 if no file uploaded', async () => {
      req.files = null;
      await FontController.uploadFont(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'No file uploaded' });
    });

    it('should return 400 for invalid file type', async () => {
      req.files = { file: { name: 'test.exe' } };
      await FontController.uploadFont(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: expect.stringContaining('Invalid file type') }));
    });

    it('should upload font successfully', async () => {
      req.files = { file: { name: 'test.ttf' } };
      FontService.uploadFont.mockResolvedValue({ id: 1, name: 'Test' });

      await FontController.uploadFont(req, res);

      expect(FontService.uploadFont).toHaveBeenCalledWith(req.files.file, 10, 1);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ id: 1, name: 'Test' });
    });

    it('should handle service errors with status', async () => {
      req.files = { file: { name: 'test.ttf' } };
      FontService.uploadFont.mockRejectedValue({ status: 409, message: 'Exists' });

      await FontController.uploadFont(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: 'Exists' });
    });

    it('should handle internal errors', async () => {
      req.files = { file: { name: 'test.ttf' } };
      FontService.uploadFont.mockRejectedValue(new Error('Fail'));

      await FontController.uploadFont(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('listFonts', () => {
    it('should list fonts successfully', async () => {
      FontService.listFonts.mockResolvedValue([{ id: 1 }]);
      await FontController.listFonts(req, res);
      expect(FontService.listFonts).toHaveBeenCalledWith(10);
      expect(res.json).toHaveBeenCalledWith([{ id: 1 }]);
    });

    it('should handle errors', async () => {
      FontService.listFonts.mockRejectedValue(new Error('Fail'));
      await FontController.listFonts(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteFont', () => {
    it('should delete font successfully', async () => {
      req.params.id = 1;
      FontService.deleteFont.mockResolvedValue();
      await FontController.deleteFont(req, res);
      expect(FontService.deleteFont).toHaveBeenCalledWith(1, 10);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('should handle service errors', async () => {
      req.params.id = 1;
      FontService.deleteFont.mockRejectedValue({ status: 404, message: 'Not Found' });
      await FontController.deleteFont(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Not Found' });
    });

    it('should handle internal errors', async () => {
      req.params.id = 1;
      FontService.deleteFont.mockRejectedValue(new Error('Fail'));
      await FontController.deleteFont(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
