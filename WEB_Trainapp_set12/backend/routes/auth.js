const express = require('express');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

const router = express.Router();

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register', async (req, res) => {
  const { name, email, password, password2, age, ticketNumber, coaches } = req.body;
  const errors = [];

  if (!name || !email || !password || !password2 || !age || !ticketNumber || !coaches) {
    errors.push({ msg: 'Please fill in all fields.' });
  }

  if (password !== password2) {
    errors.push({ msg: 'Passwords do not match.' });
  }

  if (password && password.length < 6) {
    errors.push({ msg: 'Password must be at least 6 characters.' });
  }

  if (errors.length > 0) {
    return res.render('register', {
      errors,
      name,
      email,
      age,
      ticketNumber,
      coaches
    });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      errors.push({ msg: 'Email is already registered.' });
      return res.render('register', {
        errors,
        name,
        email,
        age,
        ticketNumber,
        coaches
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashed,
      age,
      ticketNumber,
      coaches
    });

    await newUser.save();
    req.flash('success_msg', 'Registration successful. Please log in.');
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to register. Please try again.');
    res.redirect('/register');
  }
});

router.get('/login', (req, res) => {
  res.render('login');
});

router.post(
  '/login',
  passport.authenticate('local', {
    successRedirect: '/train',
    failureRedirect: '/login',
    failureFlash: true
  })
);

router.get('/logout', (req, res) => {
  req.logout(() => {
    req.flash('success_msg', 'You are logged out.');
    res.redirect('/login');
  });
});

module.exports = router;
