// Express setup adapted from CRUD Part-1.zip, WebProject/config/app.js.
const path = require('node:path');
const { randomBytes, timingSafeEqual } = require('node:crypto');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { MongoStore } = require('connect-mongo');
const loadConfig = require('./config');
const indexRoutes = require('./routes/index');
const studyRoutes = require('./routes/study-sessions');
const accountRoutes = require('./routes/account');

function createApp(config, store) {
  const app = express();
  if (config.proxyHops) app.set('trust proxy', config.proxyHops);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(helmet({
    contentSecurityPolicy: { directives: {
      upgradeInsecureRequests: config.production ? [] : null
    } },
    strictTransportSecurity: config.production ? undefined : false
  }));
  app.use('/vendor/bootstrap', express.static(path.dirname(require.resolve('bootstrap/dist/css/bootstrap.min.css'))));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: false, limit: '8kb', parameterLimit: 12 }));
  app.use(session({
    name: 'study.sid', secret: config.sessionSecret, store, resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: config.production, maxAge: 3600000 }
  }));

  // Keep form tokens in the server-side session and require them on every POST.
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.locals.editor = Boolean(req.session.editor);
    const expected = req.session.csrf;
    if (req.method === 'POST') {
      const token = req.body?._csrf;
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) ||
          !expected || !timingSafeEqual(Buffer.from(token), Buffer.from(expected))) {
        return res.status(403).render('message', { title: 'Form expired', message: 'Open the page again and resubmit the form.' });
      }
    }
    res.locals.csrf = expected;
    next();
  });
  app.locals.formToken = (req) => req.session.csrf ??= randomBytes(32).toString('hex');
  app.use('/', indexRoutes);
  app.use(accountRoutes(config));
  app.use('/sessions', studyRoutes);
  app.use((req, res) => res.status(404).render('message', { title: 'Page not found', message: 'This page or study session may have been removed.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error('Request failed:', error.name);
    res.status(status).render('message', {
      title: status === 500 ? 'Something went wrong' : 'Request could not be processed',
      message: 'Return to the directory and try again.', editor: false, csrf: null
    });
  });
  return app;
}

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  const store = MongoStore.create({ client: mongoose.connection.getClient() });
  store.on('error', (error) => console.error('Session store error:', error.name));
  createApp(config, store).listen(config.port, () => console.log('Study Session Tracker listening on port ' + config.port));
}

if (require.main === module) {
  start().catch(async (error) => {
    console.error('Startup failed:', error.name === 'Error' ? 'Check .env and database access.' : error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

module.exports = createApp;
