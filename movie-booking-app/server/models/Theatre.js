const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  screens: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Screen' }],
}, { timestamps: true });

module.exports = mongoose.model('Theatre', theatreSchema);
