const router = require('express').Router();
const multer = require('multer');
const { authenticate } = require('../middleware/auth.middleware');
const { getPdf } = require('../controllers/pdfController');
const { convertTextToSpeech, getSpeech } = require('../controllers/convertTextToSpeech');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } });
router.post('/api/translate-pdf', authenticate, upload.single('file'), (req, res, next) => {
  if (req.file && req.file.mimetype !== 'application/pdf') return res.status(400).json({ error: 'Only PDF files are accepted.' });
  return getPdf(req, res, next);
});
router.get('/api/SpeechFromText', authenticate, getSpeech);
router.get('/api/Text-to-Speech', authenticate, convertTextToSpeech);
module.exports = router;
