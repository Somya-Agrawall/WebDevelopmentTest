const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  return res.redirect('/train');
});

module.exports = router;
