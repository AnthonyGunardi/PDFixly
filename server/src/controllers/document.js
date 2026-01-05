const DocumentService = require('../services/document');
const GeminiService = require('../services/gemini');
const logger = require('../utils/logger');
const fs = require('fs');

class DocumentController {
  /**
   * Upload a document.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async uploadDocument(req, res) {
    try {
      if (!req.files || !req.files.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { tenantId, id: userId } = req.user;
      const file = req.files.file;

      const doc = await DocumentService.uploadDocument(file, userId, tenantId);

      res.status(201).json(doc);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Upload error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * List documents for current user.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async listDocuments(req, res) {
    try {
      const { tenantId, id: userId } = req.user;
      const docs = await DocumentService.listDocuments(userId, tenantId);
      res.json(docs);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('List error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get a single document.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getDocument(req, res) {
    try {
      const { id } = req.params;
      const { tenantId, id: userId } = req.user;

      const doc = await DocumentService.getDocument(id, userId, tenantId);
      res.json(doc);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Get error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Delete a document.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async deleteDocument(req, res) {
    try {
      const { id } = req.params;
      const { tenantId, id: userId } = req.user;

      await DocumentService.deleteDocument(id, userId, tenantId);
      res.status(204).send();
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Delete error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Download a document.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async downloadDocument(req, res) {
    try {
      const { id } = req.params;
      const { tenantId, id: userId } = req.user;

      const { path, title } = await DocumentService.getDownloadPath(id, userId, tenantId);
      res.download(path, title);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Download error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
  /**
   * Preview document (POST request with Base64 JSON to completely evade IDM).
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async previewDocument(req, res) {
    try {
      const { id } = req.params;
      const { tenantId, id: userId } = req.user;

      const { path: filePath } = await DocumentService.getDownloadPath(id, userId, tenantId);

      const fileBuffer = await fs.promises.readFile(filePath);
      const base64 = fileBuffer.toString('base64');

      res.json({ base64 });
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Preview error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Detect fonts in a document.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async detectFonts(req, res) {
    try {
      const { id } = req.params;
      const { tenantId, id: userId } = req.user;

      const { path: filePath } = await DocumentService.getDownloadPath(id, userId, tenantId);

      const result = await GeminiService.detectFonts(filePath);

      res.json(result);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Font detection error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = DocumentController;
