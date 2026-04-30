const express = require('express');
const Train = require('../models/train');

const router = express.Router();

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error_msg', 'Please log in to view that resource.');
  res.redirect('/login');
}

router.get('/', ensureAuthenticated, async (req, res) => {
  const trains = await Train.find().sort({ createdAt: -1 });
  res.render('trains', { trains });
});

router.get('/new', ensureAuthenticated, (req, res) => {
  res.render('train-form', { train: {}, action: '/train', method: 'POST', title: 'Add Train' });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  const { trainName, time, seatsLeft } = req.body;
  const errors = [];

  if (!trainName || !time || !seatsLeft) {
    errors.push({ msg: 'Please provide all fields for the train.' });
  }

  if (errors.length) {
    return res.render('train-form', {
      errors,
      train: { trainName, time, seatsLeft },
      action: '/train',
      method: 'POST',
      title: 'Add Train'
    });
  }

  try {
    await Train.create({ trainName, time, seatsLeft });
    req.flash('success_msg', 'Train record created successfully.');
    res.redirect('/train');
  } catch (err) {
    console.error(err);
    errors.push({ msg: 'Unable to create train. Train name may already exist.' });
    res.render('train-form', {
      errors,
      train: { trainName, time, seatsLeft },
      action: '/train',
      method: 'POST',
      title: 'Add Train'
    });
  }
});

router.get('/:id', ensureAuthenticated, async (req, res) => {
  const train = await Train.findById(req.params.id);
  if (!train) {
    req.flash('error_msg', 'Train record not found.');
    return res.redirect('/train');
  }
  res.render('train-show', { train });
});

router.get('/:id/edit', ensureAuthenticated, async (req, res) => {
  const train = await Train.findById(req.params.id);
  if (!train) {
    req.flash('error_msg', 'Train record not found.');
    return res.redirect('/train');
  }
  res.render('train-form', {
    train,
    action: `/train/${train.id}?_method=PUT`,
    method: 'POST',
    title: 'Edit Train'
  });
});

router.put('/:id', ensureAuthenticated, async (req, res) => {
  const { time, seatsLeft } = req.body;
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      req.flash('error_msg', 'Train record not found.');
      return res.redirect('/train');
    }
    train.time = time;
    train.seatsLeft = seatsLeft;
    await train.save();
    req.flash('success_msg', 'Train record updated successfully.');
    res.redirect(`/train/${train.id}`);
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update train record.');
    res.redirect('/train');
  }
});

router.get('/:id/delete', ensureAuthenticated, async (req, res) => {
  try {
    await Train.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Train record deleted successfully.');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete train record.');
  }
  res.redirect('/train');
});

module.exports = router;
