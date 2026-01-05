const { Document, Tenant } = require('../models');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');
const cache = require('../utils/cache');

const logger = require('../utils/logger');

const UPLOADS_ROOT = path.join(__dirname, '../../uploads');


class DocumentService {
  /**
   * Check tenant upload quota.
   * @param {number} tenantId
   */
  static async checkQuota(tenantId) {
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) throw { status: 404, message: 'Tenant not found' };

    if (tenant.plan === 'free') {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const count = await Document.count({
        where: {
          tenantId: tenantId,
          createdAt: { [Op.gte]: startOfMonth },
        },
      });

      if (count >= 5) {
        throw { status: 403, message: 'Monthly upload quota exceeded (Free Plan: 5 docs/month). Upgrade to Pro.' };
      }
    }
  }

  /**
   * Upload a document.
   * @param {Object} file - File object
   * @param {number} userId
   * @param {number} tenantId
   * @returns {Promise<Object>} Created document
   */
  static async uploadDocument(file, userId, tenantId) {
    await this.checkQuota(tenantId);

    const uploadDir = path.join(UPLOADS_ROOT, String(tenantId));
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}_${file.name}`;
    const storagePath = path.join(uploadDir, filename);

    await file.mv(storagePath);


    const doc = await Document.create({
      title: file.name,
      storagePath: storagePath,
      userId: userId,
      tenantId: tenantId,
      size: file.size,
    });

    cache.del(`docs_${tenantId}_${userId}`);


    return doc;
  }

  /**
   * List all documents for user.
   * @param {number} userId
   * @param {number} tenantId
   * @returns {Promise<Array>} List of documens
   */
  static async listDocuments(userId, tenantId) {
    const cacheKey = `docs_${tenantId}_${userId}`;
    const cachedDocs = cache.get(cacheKey);

    if (cachedDocs) {
      return cachedDocs;
    }

    const docs = await Document.findAll({
      where: { tenantId, userId },
      order: [['createdAt', 'DESC']],
    });

    cache.set(cacheKey, docs);
    return docs;
  }

  /**
   * Get document by ID.
   * @param {number} id
   * @param {number} userId
   * @param {number} tenantId
   * @returns {Promise<Object>} Document
   */
  static async getDocument(id, userId, tenantId) {
    const doc = await Document.findOne({
      where: { id, tenantId, userId },
    });

    if (!doc) {
      throw { status: 404, message: 'Document not found' };
    }
    return doc;
  }

  /**
   * Delete document by ID.
   * @param {number} id
   * @param {number} userId
   * @param {number} tenantId
   */
  static async deleteDocument(id, userId, tenantId) {
    const doc = await Document.findOne({
      where: { id, tenantId, userId },
    });

    if (!doc) {
      throw { status: 404, message: 'Document not found' };
    }

    if (fs.existsSync(doc.storagePath)) {
      try {
        fs.unlinkSync(doc.storagePath);
      } catch (e) {
        logger.warn('Failed to delete file on disk', e);
      }
    }

    await doc.destroy();
    

    cache.del(`docs_${tenantId}_${userId}`);

  }

  /**
   * Get download path for document.
   * @param {number} id
   * @param {number} userId
   * @param {number} tenantId
   * @returns {Promise<Object>} { path, title }
   */
  static async getDownloadPath(id, userId, tenantId) {
    const doc = await this.getDocument(id, userId, tenantId); // Re-use getDocument validation

    if (!fs.existsSync(doc.storagePath)) {
      throw { status: 404, message: 'File not found on server' };
    }

    return { path: doc.storagePath, title: doc.title };
  }
}

module.exports = DocumentService;
