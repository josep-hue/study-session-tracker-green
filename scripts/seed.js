const mongoose = require('mongoose');
const loadConfig = require('../config');
const StudySession = require('../models/study-session');

const samples = [
  { title: 'Express routes and controllers', course: 'INFR3120', date: '2026-12-03', minutes: 45, status: 'Planned' },
  { title: 'OSPF neighbour states', course: 'Advanced Networking II', date: '2026-12-02', minutes: 30, status: 'Planned' },
  { title: 'MongoDB query practice', course: 'INFR3120', date: '2026-11-30', minutes: 40, status: 'Completed' }
];

async function seed() {
  try {
    await mongoose.connect(loadConfig().mongoUri, { serverSelectionTimeoutMS: 10000 });
    // Keep existing records when the sample data is loaded again.
    for (const sample of samples) {
      const { title, course, date } = sample;
      await StudySession.updateOne({ title, course, date }, { $setOnInsert: sample }, { upsert: true });
    }
    console.log('Sample study sessions are ready.');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.name);
  process.exitCode = 1;
});
