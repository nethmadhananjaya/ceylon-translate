const pdfParse = require('pdf-parse');
const { translateText } = require('../services/translate-api');

exports.getPdf = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No PDF file uploaded.' });
  try {
    const result = await pdfParse(req.file.buffer);
    const extractedText = (result.text || '').trim();
    if (!extractedText) return res.status(422).json({ error: 'No selectable text was found in this PDF.' });
    if (extractedText.length > 20000) return res.status(413).json({ error: 'This PDF contains more than 20,000 characters. Please upload a shorter document.' });
    const translatedText = await translateText(extractedText, 'si');
    return res.json({ message: 'File translated successfully.', data: translatedText });
  } catch (error) {
    console.error('PDF translation error:', error.message);
    return res.status(500).json({ error: 'PDF translation failed.' });
  }
};
