const mongoose = require('mongoose');

const routineSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  completions: [{ type: String }], // Store as YYYY-MM-DD strings for easier matching
  goal: { type: Number, default: 30 },
}, { timestamps: true });

module.exports = mongoose.model('Routine', routineSchema);
