const { convertTextToMp3 } = require('../services/textToSpeech');
const path = require('path');
const convertTextToSpeech = async (req, res) => {
  const { text } = req.query;
  try {
    await convertTextToMp3(text);
    return res.json({ message: 'Text was synthesized' });
  } catch (error) {
    return res.status(400).json({ error: error.message || 'Text to speech failed.' });
  }
};
const getSpeech = async (req, res) => {
  return res.sendFile(path.join(__dirname, '../output.mp3'), (error) => {
    if (error && !res.headersSent) res.status(error.statusCode || 404).json({ error: 'Audio file is not available.' });
  });
};
module.exports = { convertTextToSpeech, getSpeech };
