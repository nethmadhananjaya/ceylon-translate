const mongoose = require('mongoose');

const db = async () => {
  mongoose.set('strictQuery', false);
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
};

module.exports = { db };
