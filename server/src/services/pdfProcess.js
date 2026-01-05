const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

class PdfService {
  /**
   * Process PDF with Edit Instructions
   * @param {Buffer} fileBuffer - Original PDF Buffer
   * @param {Array} instructions - List of EditInstruction objects
   * @returns {Promise<Buffer>} - Processed PDF Buffer
   */
  static async process(fileBuffer, instructions, customFonts = {}) {
    // Load PDF
    const pdfDoc = await PDFDocument.load(fileBuffer);
    const pages = pdfDoc.getPages();

    // Embed custom fonts first
    const embeddedCustomFonts = {};
    for (const [name, buffer] of Object.entries(customFonts)) {
      try {
        embeddedCustomFonts[name] = await pdfDoc.embedFont(buffer);
      } catch (e) {
        console.error(`Failed to embed custom font ${name}`, e);
      }
    }

    // Embed standard fonts
    const fonts = {
      ...embeddedCustomFonts,
      Helvetica: {
        normal: await pdfDoc.embedFont(StandardFonts.Helvetica),
        bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
        italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
        bolditalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
      },
      'Times New Roman': {
        normal: await pdfDoc.embedFont(StandardFonts.TimesRoman),
        bold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
        italic: await pdfDoc.embedFont(StandardFonts.TimesRomanItalic),
        bolditalic: await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic),
      },
      'Courier New': {
        normal: await pdfDoc.embedFont(StandardFonts.Courier),
        bold: await pdfDoc.embedFont(StandardFonts.CourierBold),
        italic: await pdfDoc.embedFont(StandardFonts.CourierOblique),
        bolditalic: await pdfDoc.embedFont(StandardFonts.CourierBoldOblique),
      },
      // Map Arial to Helvetica
      Arial: {
        normal: await pdfDoc.embedFont(StandardFonts.Helvetica),
        bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
        italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
        bolditalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
      }
    };

    for (const edit of instructions) {
      const pageIndex = edit.page - 1; // Frontend is 1-based
      if (pageIndex < 0 || pageIndex >= pages.length) continue;

      const page = pages[pageIndex];
      const { height } = page.getSize();

      // Edit BBox is in "Unscaled Viewport Coordinates" (Top-Left Origin)
      // PDF-Lib uses Bottom-Left Origin

      // Convert Coordinates
      const pdfX = edit.bbox.x;
      const pdfY = height - (edit.bbox.y + edit.bbox.height);

      // 1. Background (Whiteout or Color)
      // If transparent, we simply skip drawing the rectangle (no whiteout)
      if (edit.backgroundColor !== 'transparent') {
        const bgColorHex = edit.backgroundColor || '#ffffff';
        page.drawRectangle({
          x: pdfX,
          y: pdfY,
          width: edit.bbox.width,
          height: edit.bbox.height,
          color: PdfService.hexToRgb(bgColorHex),
        });
      }

      // 2. Draw New Text
      const family = edit.font.family || 'Helvetica';
      const weight = edit.font.weight || 'normal';
      const style = edit.font.style || 'normal';

      let styleKey = 'normal';
      if (weight === 'bold' && style === 'italic') styleKey = 'bolditalic';
      else if (weight === 'bold') styleKey = 'bold';
      else if (style === 'italic') styleKey = 'italic';

      const fontGroup = fonts[family] || fonts['Helvetica'];
      const font = fontGroup[styleKey];
      const fontSize = edit.font.size;

      page.drawText(edit.newText, {
        x: pdfX,
        y: pdfY + edit.bbox.height / 2 - fontSize / 3, // Approximate vertical center
        size: fontSize,
        font: font,
        color: PdfService.hexToRgb(edit.font.color),
        maxWidth: edit.bbox.width,
      });
    }

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  }

  static hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? rgb(parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255)
      : rgb(0, 0, 0);
  }
}

module.exports = PdfService;
