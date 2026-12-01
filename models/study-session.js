// Adapted from CRUD Part-1.zip, WebProject/models/book.js.
const mongoose = require('mongoose');

const statuses = ['Planned', 'Completed'];
const sessionSchema = mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  course: { type: String, required: true, trim: true, maxlength: 40 },
  date: {
    type: String,
    required: true,
    validate: function (value) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(value + 'T00:00:00Z');
      return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }
  },
  minutes: { type: Number, required: true, min: 5, max: 600, validate: Number.isInteger },
  status: { type: String, required: true, enum: statuses }
}, { collection: 'studysessions', timestamps: true });

module.exports = mongoose.model('StudySession', sessionSchema);
module.exports.statuses = statuses;
