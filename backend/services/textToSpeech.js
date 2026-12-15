const textToSpeech = require('@google-cloud/text-to-speech');
const fs = require('fs/promises');
const path = require('path');
if (!process.env.CREDENTIALS) throw new Error('CREDENTIALS is missing from backend/.env');
let credentials;
try { credentials = JSON.parse(process.env.CREDENTIALS); }
catch { throw new Error('CREDENTIALS in backend/.env must be valid one-line JSON.'); }
const client = new textToSpeech.TextToSpeechClient({ credentials, projectId: credentials.project_id });

exports.convertTextToMp3 = async (text) => {
  if (typeof text !== 'string' || !text.trim() || text.length > 5000) throw new Error('Text must contain 1 to 5,000 characters.');
  const [response] = await client.synthesizeSpeech({
    input: { text },
    voice: { languageCode: 'en-US', ssmlGender: 'NEUTRAL' },
    audioConfig: { audioEncoding: 'MP3' },
  });
  await fs.writeFile(path.join(__dirname, '../output.mp3'), response.audioContent);
};
