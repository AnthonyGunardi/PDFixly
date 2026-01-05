const { Font, Tenant } = require('../models');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

const UPLOADS_ROOT = path.join(__dirname, '../uploads');
const FONTS_DIR = 'fonts';

class FontService {

  static async listFonts(tenantId) {
    return await Font.findAll({
      where: { tenantId },
      order: [['name', 'ASC']],
    });
  }

  static async uploadFont(file, tenantId, userId) {
    const tenantFontDir = path.join(UPLOADS_ROOT, String(tenantId), FONTS_DIR);
    if (!fs.existsSync(tenantFontDir)) {
      fs.mkdirSync(tenantFontDir, { recursive: true });
    }

    // Sanitize filename to prevent issues
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${Date.now()}_${sanitizedName}`;
    const storagePath = path.join(tenantFontDir, filename);

    await file.mv(storagePath);

    // Try to infer a nice name from the filename (remove extension and timestamp components if possible, 
    // but here we just use the original name minus extension)
    const displayName = file.name.replace(/\.[^/.]+$/, "");

    const font = await Font.create({
      name: displayName,
      originalName: file.name,
      storagePath: storagePath,
      mimeType: file.mimetype,
      tenantId: tenantId,
      userId: userId,
    });

    return font;
  }

  static async deleteFont(id, tenantId) {
    const font = await Font.findOne({
      where: { id, tenantId },
    });

    if (!font) {
      throw { status: 404, message: 'Font not found' };
    }

    if (fs.existsSync(font.storagePath)) {
      try {
        fs.unlinkSync(font.storagePath);
      } catch (e) {
        logger.warn('Failed to delete font file on disk', e);
      }
    }

    await font.destroy();
  }

  /**
   * Get all fonts for a tenant as a map of Name -> Bytes (Buffer)
   * This is used by the PDF Processor to embed fonts.
   */
  static async getFontMap(tenantId) {
    const fonts = await Font.findAll({ where: { tenantId } });
    const fontMap = {};

    for (const font of fonts) {
      try {
        if (fs.existsSync(font.storagePath)) {
          const buffer = await fs.promises.readFile(font.storagePath);
          fontMap[font.name] = buffer;
        }
      } catch (e) {
        logger.error(`Failed to load font ${font.name} at ${font.storagePath}`, e);
      }
    }
    return fontMap;
  }
}

module.exports = FontService;
