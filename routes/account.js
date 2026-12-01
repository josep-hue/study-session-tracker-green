const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { verifyPassword } = require('../lib/password');

module.exports = function accountRoutes(config) {
  const router = express.Router();
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8',
    legacyHeaders: false, skipSuccessfulRequests: true,
    handler: (req, res) => res.status(429).render('message', {
      title: 'Too many sign-in attempts', message: 'Wait 15 minutes and try again.'
    })
  });

  router.get('/login', (req, res) => {
    if (req.session.editor) return res.redirect('/sessions');
    res.render('login', { title: 'Editor sign-in', csrf: req.app.locals.formToken(req), error: null });
  });

  router.post('/login', limit, async (req, res) => {
    const { username, password } = req.body;
    const valid = typeof password === 'string' && password.length <= 256 &&
      await verifyPassword(password, config.passwordHash);
    if (!valid || username !== config.username) {
      return res.status(401).render('login', { title: 'Editor sign-in', error: 'The username or password was incorrect.' });
    }
    // Replace the anonymous session after a successful sign-in.
    await new Promise((resolve, reject) => req.session.regenerate((error) => error ? reject(error) : resolve()));
    req.session.editor = true;
    req.app.locals.formToken(req);
    await new Promise((resolve, reject) => req.session.save((error) => error ? reject(error) : resolve()));
    res.redirect(303, '/sessions');
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('study.sid');
      res.redirect(303, '/');
    });
  });

  return router;
};
