const ExportService = require('../services/export');
const logger = require('../utils/logger');

class ExportController {
  static async exportPdf(req, res) {
    logger.info('Export PDF request received');
    try {
      const { file } = req.files || {};
      const { instructions } = req.body;
      const { tenantId } = req.user || {}; // user might be undefined if auth fails but we are strict now

      const processedPdfBuffer = await ExportService.processExport(file, instructions, tenantId);

      logger.info('PDF processed successfully', { outputSize: processedPdfBuffer.length });

      const base64 = processedPdfBuffer.toString('base64');
      res.json({ base64 });
    } catch (error) {
      logger.error('Export PDF error', { error: error.message, stack: error.stack });
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ExportController;
