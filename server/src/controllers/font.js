const FontService = require('../services/font');
const logger = require('../utils/logger');

class FontController {
  static async uploadFont(req, res) {
    try {
      if (!req.files || !req.files.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { tenantId, id: userId } = req.user;
      const file = req.files.file;

      const allowedExtensions = ['.ttf', '.otf', '.woff', '.woff2'];
      const ext = require('path').extname(file.name).toLowerCase();
      if (!allowedExtensions.includes(ext)) {
        return res.status(400).json({ error: 'Invalid file type. Only TTF, OTF, WOFF allowed.' });
      }

      const font = await FontService.uploadFont(file, tenantId, userId);
      res.status(201).json(font);
    } catch (error) {
      if (error.status) return res.status(error.status).json({ error: error.message });
      logger.error('Font upload error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async listFonts(req, res) {
    try {
      const { tenantId } = req.user;
      const fonts = await FontService.listFonts(tenantId);
      res.json(fonts);
    } catch (error) {
      logger.error('Font list error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async deleteFont(req, res) {
    try {
      const { id } = req.params;
      const { tenantId } = req.user;
      await FontService.deleteFont(id, tenantId);
      res.status(204).send();
    } catch (error) {
      if (error.status) return res.status(error.status).json({ error: error.message });
      logger.error('Font delete error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = FontController;
