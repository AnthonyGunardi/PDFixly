const GeminiService = require('../../services/gemini');
const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');

// Mock dependencies
jest.mock('@google/genai');
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  promises: {
    readFile: jest.fn()
  }
}));
jest.mock('../../utils/logger', () => ({ error: jest.fn(), warn: jest.fn(), info: jest.fn() }));

describe('GeminiService', () => {
  const mockGenerateContent = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GEMINI_API_KEY = 'test-key';

    // Mock GoogleGenAI constructor and methods
    GoogleGenAI.mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent
      }
    }));
  });

  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  describe('detectFonts', () => {
    it('should detect fonts successfully', async () => {
      const mockResult = {
        fonts: [{ name: 'Arial', confidence: 'High', type: 'Sans-serif' }],
        message: 'Fonts detected'
      };

      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockResolvedValue(Buffer.from('pdf-content'));

      mockGenerateContent.mockResolvedValue({
        text: JSON.stringify(mockResult)
      });

      const result = await GeminiService.detectFonts('/path/to/doc.pdf');

      expect(result).toEqual(mockResult);
      expect(fs.promises.readFile).toHaveBeenCalledWith('/path/to/doc.pdf');
    });

    it('should throw error if API key is missing', async () => {
      delete process.env.GEMINI_API_KEY;
      await expect(GeminiService.detectFonts('/path/to/doc.pdf'))
        .rejects
        .toEqual(expect.objectContaining({ message: expect.stringContaining('GEMINI_API_KEY is missing') }));
    });

    it('should throw error if file does not exist', async () => {
      fs.existsSync.mockReturnValue(false);
      await expect(GeminiService.detectFonts('/path/to/doc.pdf'))
        .rejects
        .toEqual(expect.objectContaining({ message: expect.stringContaining('File not found') }));
    });

    it('should handle response.text as a function', async () => {
      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockResolvedValue(Buffer.from('pdf'));

      mockGenerateContent.mockResolvedValue({
        text: () => JSON.stringify({ fonts: [], message: 'OK' })
      });

      const result = await GeminiService.detectFonts('/path');
      expect(result.message).toBe('OK');
    });

    it('should throw error if text is empty', async () => {
      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockResolvedValue(Buffer.from('pdf'));

      mockGenerateContent.mockResolvedValue({ text: '' });

      await expect(GeminiService.detectFonts('/path'))
        .rejects.toEqual(expect.objectContaining({ message: expect.stringContaining('AI Font detection failed') }));
    });

    it('should handle invalid JSON response gracefully', async () => {
      fs.existsSync.mockReturnValue(true);
      fs.promises.readFile.mockResolvedValue(Buffer.from('pdf-content'));

      mockGenerateContent.mockResolvedValue({
        text: 'Invalid JSON content'
      });

      const result = await GeminiService.detectFonts('/path/to/doc.pdf');

      expect(result.fonts).toEqual([]);
      expect(result.message).toContain('invalid format');
    });
  });
});
