const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

class GeminiService {
  /**
   * Detect fonts in a PDF document.
   * @param {string} filePath - Absolute path to the PDF file
   * @returns {Promise<Object>} - Detection result
   */
  static async detectFonts(filePath) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is missing');
      }

      // Initialize with correct option structure
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      if (!fs.existsSync(filePath)) {
        throw new Error('File not found');
      }

      const fileBuffer = await fs.promises.readFile(filePath);
      const base64Data = fileBuffer.toString('base64');

      const prompt = `Analyze this PDF and list the fonts used in the document. 
      Return the response in strict JSON format with the following structure:
      {
        "fonts": [
          {
            "name": "Font Name",
            "confidence": "High/Medium/Low",
            "type": "Serif/Sans-serif/etc"
          }
        ],
        "message": "A brief summary or recommendation."
      }
      If you cannot identify specific fonts, give your best guess based on visual appearance.
      Do not include markdown code blocks (like \`\`\`json), just the raw JSON string.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: 'application/pdf', data: base64Data } }
            ]
          }
        ]
      });

      let text = response.text;

      if (typeof text === 'function') {
        text = text();
      }

      if (!text) {
        throw new Error('No text in response');
      }

      // Clean up markdown code blocks if present (Gemini often adds them despite instructions)
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();

      try {
        const json = JSON.parse(text);
        return json;
      } catch (parseError) {
        logger.error('Failed to parse AI response:', text);
        return {
          fonts: [],
          message: "AI analysis completed but returned invalid format.",
          raw: text
        };
      }

    } catch (error) {
      logger.error('AI Font Detection Error:', error);
      throw { status: 500, message: 'AI Font detection failed: ' + error.message };
    }
  }
}

module.exports = GeminiService;
