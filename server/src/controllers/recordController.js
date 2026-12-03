import { analyzeRecordDocument } from '../services/geminiService.js';

export async function analyzeRecord(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No document uploaded. Please attach an image (JPG, PNG, WEBP) or PDF file.',
      });
    }

    const result = await analyzeRecordDocument({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
    });

    // Do not persist uploaded file or log personal health records
    res.json({
      model: result.model,
      documentSummary: result.documentSummary,
      extractedCount: result.records.length,
      records: result.records,
    });
  } catch (err) {
    next(err);
  }
}
