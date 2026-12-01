// Adapted from CRUD Part-1.zip, WebProject/routes/book.js.
const express = require('express');
const router = express.Router();
const sessions = require('../controllers/study-sessions');

function requireEditor(req, res, next) {
  if (req.session.editor) return next();
  if (req.method === 'GET') return res.redirect('/login');
  res.status(403).render('message', { title: 'Sign-in required', message: 'Sign in to change study sessions.' });
}

router.get('/', sessions.list);
router.get('/new', requireEditor, sessions.newForm);
router.post('/', requireEditor, sessions.create);
router.get('/:id', sessions.detail);
router.get('/:id/edit', requireEditor, sessions.editForm);
router.post('/:id/edit', requireEditor, sessions.update);
router.get('/:id/delete', requireEditor, sessions.confirmDelete);
router.post('/:id/delete', requireEditor, sessions.remove);

module.exports = router;
