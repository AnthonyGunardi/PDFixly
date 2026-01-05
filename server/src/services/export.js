const PdfService = require('./pdfProcess');
const FontService = require('./font');
const fs = require('fs');

class ExportService {
  static async processExport(file, instructionsJSON, tenantId) {
    if (!file) {
      throw { status: 400, message: 'No file uploaded' };
    }

    // Handle file buffer extraction
    let fileBuffer;
    if (file.tempFilePath) {
      fileBuffer = fs.readFileSync(file.tempFilePath);
    } else {
      fileBuffer = file.data;
    }

    const instructions = instructionsJSON ? JSON.parse(instructionsJSON) : [];

    // Fetch custom fonts if tenantId is present
    let customFonts = {};
    if (tenantId) {
      customFonts = await FontService.getFontMap(tenantId);
    }

    // Process PDF
    const processedBuffer = await PdfService.process(fileBuffer, instructions, customFonts);

    return processedBuffer;
  }
}

module.exports = ExportService;
