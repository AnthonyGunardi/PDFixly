jest.mock('../../models', () => ({

  Document: {
    create: jest.fn(),
    count: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  },
  Tenant: {
    findByPk: jest.fn(),
  },
}));

jest.mock('../../utils/cache', () => ({
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
}));

const DocumentService = require('../../services/document');
const { Document, Tenant } = require('../../models');
const cache = require('../../utils/cache');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');

// Mock fs using spies instead of module replacement to avoid breaking require()
jest.mock('fs', () => {
  const originalFs = jest.requireActual('fs');
  return {
    ...originalFs,
    existsSync: jest.fn(),
    mkdirSync: jest.fn(),
    unlinkSync: jest.fn(),
  };
});

describe('Document Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkQuota', () => {
    it('should throw 404 if tenant not found', async () => {
      Tenant.findByPk.mockResolvedValue(null);
      await expect(DocumentService.checkQuota(99))
        .rejects.toEqual({ status: 404, message: 'Tenant not found' });
    });

    it('should throw 403 if free plan quota exceeded', async () => {
      Tenant.findByPk.mockResolvedValue({ id: 1, plan: 'free' });
      Document.count.mockResolvedValue(5);
      await expect(DocumentService.checkQuota(1))
        .rejects.toEqual(expect.objectContaining({ status: 403 }));
    });

    it('should pass if free plan within quota', async () => {
      Tenant.findByPk.mockResolvedValue({ id: 1, plan: 'free' });
      Document.count.mockResolvedValue(4);
      await DocumentService.checkQuota(1);
      expect(Document.count).toHaveBeenCalled();
    });

    it('should pass if pro plan', async () => {
      Tenant.findByPk.mockResolvedValue({ id: 1, plan: 'pro' });
      await DocumentService.checkQuota(1);
      expect(Document.count).not.toHaveBeenCalled();
    });
  });

  describe('uploadDocument', () => {
    const mockFile = { name: 'test.pdf', size: 100, mv: jest.fn() };

    it('should upload successfully', async () => {
      Tenant.findByPk.mockResolvedValue({ id: 1, plan: 'pro' });
      fs.existsSync.mockReturnValue(false);

      Document.create.mockResolvedValue({ id: 1, title: 'test.pdf' });

      const result = await DocumentService.uploadDocument(mockFile, 10, 1);

      expect(fs.mkdirSync).toHaveBeenCalled();
      expect(mockFile.mv).toHaveBeenCalled();
      expect(Document.create).toHaveBeenCalled();
      expect(cache.del).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should not mkdir if dir exists', async () => {
      Tenant.findByPk.mockResolvedValue({ id: 1, plan: 'pro' });
      fs.existsSync.mockReturnValue(true);
      Document.create.mockResolvedValue({ id: 1 });

      await DocumentService.uploadDocument(mockFile, 10, 1);

      expect(fs.mkdirSync).not.toHaveBeenCalled();
    });
  });

  describe('listDocuments', () => {
    it('should return cached docs', async () => {
      cache.get.mockReturnValue([{ id: 1 }]);
      const res = await DocumentService.listDocuments(10, 1);
      expect(res).toHaveLength(1);
      expect(Document.findAll).not.toHaveBeenCalled();
    });

    it('should fetch from DB and cache', async () => {
      cache.get.mockReturnValue(null);
      Document.findAll.mockResolvedValue([{ id: 2 }]);
      const res = await DocumentService.listDocuments(10, 1);
      expect(res).toHaveLength(1);
      expect(cache.set).toHaveBeenCalled();
    });
  });

  describe('getDocument', () => {
    it('should return doc', async () => {
      Document.findOne.mockResolvedValue({ id: 1 });
      const res = await DocumentService.getDocument(1, 10, 1);
      expect(res).toEqual({ id: 1 });
    });

    it('should throw 404', async () => {
      Document.findOne.mockResolvedValue(null);
      await expect(DocumentService.getDocument(1, 10, 1))
        .rejects.toEqual(expect.objectContaining({ status: 404 }));
    });
  });

  describe('deleteDocument', () => {
    it('should delete file and record', async () => {
      const mockDoc = { id: 1, storagePath: '/tmp/file', destroy: jest.fn() };
      Document.findOne.mockResolvedValue(mockDoc);
      fs.existsSync.mockReturnValue(true);

      await DocumentService.deleteDocument(1, 10, 1);
      expect(fs.unlinkSync).toHaveBeenCalled();
      expect(mockDoc.destroy).toHaveBeenCalled();
      expect(cache.del).toHaveBeenCalled(); // Ensure cache is cleared
    });

    it('should handle file delete error gracefully', async () => {
      const mockDoc = { id: 1, storagePath: '/tmp/file', destroy: jest.fn() };
      Document.findOne.mockResolvedValue(mockDoc);
      fs.existsSync.mockReturnValue(true);
      fs.unlinkSync.mockImplementation(() => { throw new Error('fail'); });

      await DocumentService.deleteDocument(1, 10, 1);
      expect(mockDoc.destroy).toHaveBeenCalled();

    });

    it('should throw 404', async () => {
      Document.findOne.mockResolvedValue(null);
      await expect(DocumentService.deleteDocument(1, 10, 1))
        .rejects.toEqual(expect.objectContaining({ status: 404 }));
    });

    it('should skip unlink if file does not exist on disk', async () => {
      const mockDoc = { id: 1, storagePath: '/tmp/file', destroy: jest.fn() };
      Document.findOne.mockResolvedValue(mockDoc);
      fs.existsSync.mockReturnValue(false);


      await DocumentService.deleteDocument(1, 10, 1);
      expect(fs.unlinkSync).not.toHaveBeenCalled();
      expect(mockDoc.destroy).toHaveBeenCalled();
    });
  });

  describe('getDownloadPath', () => {
    it('should return path if exists', async () => {
      const mockDoc = { id: 1, storagePath: '/path', title: 't.pdf' };
      Document.findOne.mockResolvedValue(mockDoc);
      fs.existsSync.mockReturnValue(true);

      const res = await DocumentService.getDownloadPath(1, 10, 1);
      expect(res).toEqual({ path: '/path', title: 't.pdf' });
    });

    it('should throw 404 if file missing on disk', async () => {
      const mockDoc = { id: 1, storagePath: '/path' };
      Document.findOne.mockResolvedValue(mockDoc);
      fs.existsSync.mockReturnValue(false);

      await expect(DocumentService.getDownloadPath(1, 10, 1))
        .rejects.toEqual(expect.objectContaining({ status: 404, message: 'File not found on server' }));
    });
  });
});
