const History = require('../models/translaterHistoryModel');
const translator = require('../services/translate-api');
const { format } = require('date-fns');
const mongoose = require('mongoose');

const setTranslaterHistory = async (req, res) => {
  const { userenterdtext, translatedtextlanguage } = req.body;
  if (typeof userenterdtext !== 'string' || !userenterdtext.trim() || userenterdtext.length > 20000 || !['si', 'en'].includes(translatedtextlanguage)) {
    return res.status(400).json({ error: 'Enter text (up to 20,000 characters) and select a supported language.' });
  }
  try {
    const sourceLanguage = await translator.detectLanguage(userenterdtext);
    const translatedText = await translator.translateText(userenterdtext, translatedtextlanguage);
    const item = await History.create({ userenterdtext, userenterdtextlanguage: sourceLanguage, translatedtext: translatedText, translatedtextlanguage, date: format(new Date(), 'yyyy-MM-dd'), userid: req.user.userId });
    return res.status(201).json({ translaterhistory: item, translatedText, userEnterdTextLanguage: sourceLanguage });
  } catch (error) {
    console.error('Translation/history create error:', error.message);
    return res.status(500).json({ error: 'Translation failed.' });
  }
};

const getTranslaterHistory = async (req, res) => {
  try {
    const items = await History.find({ userid: req.user.userId }).sort({ _id: -1 }).limit(500);
    return res.json({ items: items.map(item => item.toObject({ getters: true })) });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to load translation history.' });
  }
};

const getOneTranslaterHistory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.itemid)) return res.status(400).json({ error: 'Invalid history ID.' });
  const item = await History.findOne({ _id: req.params.itemid, userid: req.user.userId });
  if (!item) return res.status(404).json({ error: 'History item not found.' });
  return res.json({ item: item.toObject({ getters: true }) });
};

const updateTranslaterHistory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.itemid)) return res.status(400).json({ error: 'Invalid history ID.' });
  const { userenterdtext } = req.body;
  if (typeof userenterdtext !== 'string' || !userenterdtext.trim() || userenterdtext.length > 20000) return res.status(400).json({ error: 'Enter text up to 20,000 characters.' });
  try {
    const item = await History.findOne({ _id: req.params.itemid, userid: req.user.userId });
    if (!item) return res.status(404).json({ error: 'History item not found.' });
    const translatedText = await translator.translateText(userenterdtext, item.translatedtextlanguage);
    item.userenterdtext = userenterdtext;
    item.translatedtext = translatedText;
    await item.save();
    return res.json({ item: item.toObject({ getters: true }), translatedText });
  } catch (error) {
    console.error('History update error:', error.message);
    return res.status(500).json({ error: 'Unable to update history item.' });
  }
};

const deleteOneTranslationHistory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.itemid)) return res.status(400).json({ error: 'Invalid history ID.' });
  const result = await History.findOneAndDelete({ _id: req.params.itemid, userid: req.user.userId });
  if (!result) return res.status(404).json({ error: 'History item not found.' });
  return res.json({ message: 'Deleted item.' });
};

const deleteAllTranslationHistory = async (req, res) => {
  try {
    await History.deleteMany({ userid: req.user.userId });
    return res.json({ message: 'Deleted all items.' });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to delete history.' });
  }
};

module.exports = { setTranslaterHistory, getTranslaterHistory, getOneTranslaterHistory, updateTranslaterHistory, deleteOneTranslationHistory, deleteAllTranslationHistory };
