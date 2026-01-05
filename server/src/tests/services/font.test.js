const FontService = require('../../services/font');
const { Font } = require('../../models');
const fs = require('fs');
const path = require('path');

// Mock dependencies
jest.mock('../../models', () => ({
  Font: {
    findAll: jest.fn(),
    create: jest.fn(),
    findOne: jest.fn(),
    destroy: jest.fn()
  }
}));

jest.mock('fs', () => ({
  existsSync: jest.fn(),
  mkdirSync: jest.fn(),
  unlinkSync: jest.fn(),
  promises: {
    readFile: jest.fn()
  }
}));

jest.mock('../../utils/logger', () => ({ error: jest.fn(), warn: jest.fn(), info: jest.fn() }));

describe('FontService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listFonts', () => {
    it('should return list of fonts for tenant', async () => {
      const mockFonts = [{ id: 1, name: 'MyFont' }];
      Font.findAll.mockResolvedValue(mockFonts);

      const result = await FontService.listFonts(1);
      expect(result).toEqual(mockFonts);
      expect(Font.findAll).toHaveBeenCalledWith({
        where: { tenantId: 1 },
        order: [['name', 'ASC']]
      });
    });
  });

  describe('uploadFont', () => {
    it('should upload font successfully', async () => {
      const mockFile = {
        name: 'test.ttf',
        mimetype: 'font/ttf',
        mv: jest.fn()
      };

      Font.create.mockResolvedValue({ id: 1, name: 'test' });
      fs.existsSync.mockReturnValue(false); // Simulate dir needs creation

      const result = await FontService.uploadFont(mockFile, 1, 1);

      expect(fs.mkdirSync).toHaveBeenCalled();
      expect(mockFile.mv).toHaveBeenCalled();
      expect(Font.create).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result).toBeDefined();
    });

    it('should not mkdir if dir exists', async () => {
      const mockFile = { name: 'f.ttf', mv: jest.fn(), mimetype: 'f/t' };
      Font.create.mockResolvedValue({});
      fs.existsSync.mockReturnValue(true); // Dir exists

      await FontService.uploadFont(mockFile, 1, 1);
      expect(fs.mkdirSync).not.toHaveBeenCalled();
    });
  });

  describe('deleteFont', () => {
    it('should skip unlink if file does not exist', async () => {
      const mockFont = { id: 1, storagePath: '/p', destroy: jest.fn() };
      Font.findOne.mockResolvedValue(mockFont);
      fs.existsSync.mockReturnValue(false); // File missing

      await FontService.deleteFont(1, 1);
      expect(fs.unlinkSync).not.toHaveBeenCalled();
      expect(mockFont.destroy).toHaveBeenCalled();
    });

    it('should delete font successfully', async () => {
      const mockFont = {
        id: 1,
        storagePath: '/path/to/font',
        destroy: jest.fn()
      };

      Font.findOne.mockResolvedValue(mockFont);
      fs.existsSync.mockReturnValue(true);

      await FontService.deleteFont(1, 1);

      expect(fs.unlinkSync).toHaveBeenCalledWith('/path/to/font');
      expect(mockFont.destroy).toHaveBeenCalled();
    });

    it('should throw error if font not found', async () => {
      Font.findOne.mockResolvedValue(null);
      await expect(FontService.deleteFont(999, 1))
        .rejects
        .toEqual(expect.objectContaining({ message: 'Font not found' }));
    });
    it('should handle fs unlink error gracefully', async () => {
      const mockFont = { id: 1, storagePath: '/file', destroy: jest.fn() };
      Font.findOne.mockResolvedValue(mockFont);
      fs.existsSync.mockReturnValue(true);
      fs.unlinkSync.mockImplementation(() => { throw new Error('Delete fail'); });

      await FontService.deleteFont(1, 1);

      expect(mockFont.destroy).toHaveBeenCalled();
    });
  });

  describe('getFontMap', () => {
    it('should return map of fonts', async () => {
      const mockFonts = [{ name: 'F1', storagePath: '/p1' }];
      Font.findAll.mockResolvedValue(mockFonts);
      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockResolvedValue(Buffer.from('content'));

      const map = await FontService.getFontMap(1);
      expect(map).toEqual({ 'F1': Buffer.from('content') });
    });

    it('should skip fonts that do not exist on disk', async () => {
      const mockFonts = [{ name: 'F1', storagePath: '/p1' }];
      Font.findAll.mockResolvedValue(mockFonts);
      fs.existsSync.mockReturnValue(false);

      const map = await FontService.getFontMap(1);
      expect(map).toEqual({});
    });

    it('should handle read errors gracefully', async () => {
      const mockFonts = [{ name: 'F1', storagePath: '/p1' }];
      Font.findAll.mockResolvedValue(mockFonts);
      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockRejectedValue(new Error('Read fail'));

      const map = await FontService.getFontMap(1);
      expect(map).toEqual({});
    });
  });
});
