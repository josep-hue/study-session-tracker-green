// Adapted from CRUD Part-1.zip, WebProject/routes/index.js.
const express = require('express');
const router = express.Router();

router.get('/', function (req, res) {
  res.render('home', { title: 'Study Session Tracker' });
});

module.exports = router;
