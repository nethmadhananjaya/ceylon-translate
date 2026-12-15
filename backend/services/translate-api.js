const { Translate } = require('@google-cloud/translate').v2;
if (!process.env.CREDENTIALS) throw new Error('CREDENTIALS is missing from backend/.env');
let CREDENTIALS;
try { CREDENTIALS = JSON.parse(process.env.CREDENTIALS); }
catch { throw new Error('CREDENTIALS in backend/.env must be valid one-line JSON.'); }
const translate = new Translate({ credentials: CREDENTIALS, projectId: CREDENTIALS.project_id });

const detectLanguage = async (text) => {
  const [response] = await translate.detect(text);
  return response.language;
};
const translateText = async (text, targetLanguage) => {
  const [response] = await translate.translate(text, targetLanguage);
  return response;
};
module.exports = { translateText, detectLanguage };
