const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema(
  {
    trainName: { type: String, required: true, unique: true },
    time: { type: String, required: true },
    seatsLeft: { type: Number, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Train', trainSchema);
