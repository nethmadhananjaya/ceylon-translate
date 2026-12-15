const express = require('express');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const { Translate } = require('@google-cloud/translate').v2;
const { authenticate } = require('../middleware/auth.middleware');

const uploadRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 }, fileFilter: (req, file, cb) => {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype)) return cb(new Error('Only PNG, JPEG and WEBP images are accepted.'));
  cb(null, true);
} });

let translate;
try {
  if (!process.env.CREDENTIALS) throw new Error('CREDENTIALS is missing from backend/.env');
  const credentials = JSON.parse(process.env.CREDENTIALS);
  translate = new Translate({ credentials, projectId: credentials.project_id });
} catch (error) {
  console.error('Google Translation credentials configuration:', error.message);
  throw error;
}

uploadRouter.post('/upload', authenticate, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please upload an image.' });
  try {
    const { data: { text } } = await Tesseract.recognize(req.file.buffer, 'eng');
    if (!text.trim()) return res.status(422).json({ error: 'No readable English text was found in the image.' });
    const [translation] = await translate.translate(text.slice(0, 20000), 'si');
    return res.json({ text: translation });
  } catch (error) {
    console.error('Image translation error:', error.message);
    return res.status(500).json({ error: 'Image translation failed.' });
  }
});

module.exports = uploadRouter;
