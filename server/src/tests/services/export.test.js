jest.mock('../../services/pdfProcess', () => ({

  process: jest.fn(),
}));

jest.mock('../../services/font', () => ({
  getFontMap: jest.fn().mockResolvedValue({}),
}));

const ExportService = require('../../services/export');
const PdfService = require('../../services/pdfProcess');

describe('Export Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processExport', () => {
    it('should throw 400 if no file', async () => {
      await expect(ExportService.processExport(null, "[]"))
        .rejects.toEqual({ status: 400, message: 'No file uploaded' });
    });

    it('should process file buffer and instructions', async () => {
      const mockFile = { data: Buffer.from('pdf content') };
      const outputBuffer = Buffer.from('processed');
      PdfService.process.mockResolvedValue(outputBuffer);

      const result = await ExportService.processExport(mockFile, JSON.stringify([{ action: 'merge' }]));

      expect(result).toEqual(outputBuffer);
      expect(PdfService.process).toHaveBeenCalledWith(
        mockFile.data,
        [{ action: 'merge' }],
        {}
      );
    });

    it('should handle tempFilePath if provided (e.g., from express-fileupload)', async () => {
      const fs = require('fs');
      jest.spyOn(fs, 'readFileSync').mockReturnValue(Buffer.from('file content'));

      const mockFile = { tempFilePath: '/tmp/file' };
      PdfService.process.mockResolvedValue(Buffer.from('out'));

      await ExportService.processExport(mockFile, "[]");

      expect(fs.readFileSync).toHaveBeenCalledWith('/tmp/file');
    });

    it('should default to empty instructions if not provided', async () => {
      const mockFile = { data: Buffer.from('pdf') };
      PdfService.process.mockResolvedValue(Buffer.from('out'));

      await ExportService.processExport(mockFile, null);

      expect(PdfService.process).toHaveBeenCalledWith(expect.any(Buffer), [], {});
    });

    it('should fetch custom fonts if tenantId provided', async () => {
      const mockFile = { data: Buffer.from('pdf') };
      PdfService.process.mockResolvedValue(Buffer.from('out'));

      const FontService = require('../../services/font');

      await ExportService.processExport(mockFile, "[]", 10);

      expect(FontService.getFontMap).toHaveBeenCalledWith(10);
    });
  });
});
