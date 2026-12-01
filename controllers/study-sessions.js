// The list follows CRUD Part-1.zip, WebProject/routes/book.js.
// The remaining handlers apply the Mongoose CRUD patterns in MongoDB(3).pptx.
const mongoose = require('mongoose');
const StudySession = require('../models/study-session');

const notices = { created: 'Study session added.', updated: 'Study session updated.', deleted: 'Study session deleted.' };

function renderForm(res, values, editing, error = null) {
  res.status(error ? 422 : 200).render('form', {
    title: editing ? 'Edit study session' : 'Add a study session',
    values, editing, error, statuses: StudySession.statuses
  });
}

async function findSession(req, res, next) {
  // Invalid IDs and removed records both go to the normal 404 page.
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return next();
  const entry = await StudySession.findById(req.params.id);
  if (!entry) return next();
  res.locals.entry = entry;
  return entry;
}

function readForm(body) {
  // Copy the five form fields explicitly so a POST cannot alter other fields.
  const values = {};
  for (const field of ['title', 'course', 'date', 'minutes', 'status']) {
    values[field] = typeof body[field] === 'string' ? body[field].trim() : '';
  }
  return values;
}

async function save(req, res, next, entry, editing) {
  const values = readForm(req.body);
  entry.set({ ...values, minutes: /^\d{1,3}$/.test(values.minutes) ? Number(values.minutes) : NaN });
  try {
    await entry.save();
  } catch (error) {
    if (error.name === 'DocumentNotFoundError') return next();
    if (error.name !== 'ValidationError') throw error;
    return renderForm(res, { ...values, _id: entry._id }, editing,
      'Check the topic, course, date, status, and enter 5 to 600 whole minutes.');
  }
  res.redirect(303, '/sessions?result=' + (editing ? 'updated' : 'created'));
}

exports.list = async function (req, res) {
  const entries = await StudySession.find().sort({ date: -1, _id: -1 });
  const result = req.query.result;
  const notice = typeof result === 'string' && Object.hasOwn(notices, result) ? notices[result] : null;
  res.render('sessions', { title: 'Session directory', entries, notice });
};

exports.newForm = function (req, res) {
  renderForm(res, { date: new Date().toISOString().slice(0, 10), status: 'Planned' }, false);
};

exports.create = function (req, res, next) {
  return save(req, res, next, new StudySession(), false);
};

exports.detail = async function (req, res, next) {
  const entry = await findSession(req, res, next);
  if (entry) res.render('detail', { title: entry.title });
};

exports.editForm = async function (req, res, next) {
  const entry = await findSession(req, res, next);
  if (entry) renderForm(res, entry, true);
};

exports.update = async function (req, res, next) {
  const entry = await findSession(req, res, next);
  if (entry) await save(req, res, next, entry, true);
};

exports.confirmDelete = async function (req, res, next) {
  const entry = await findSession(req, res, next);
  if (entry) res.render('confirm', { title: 'Delete study session' });
};

exports.remove = async function (req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return next();
  const result = await StudySession.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) return next();
  res.redirect(303, '/sessions?result=deleted');
};
