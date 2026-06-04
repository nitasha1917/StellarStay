// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  checkin: {
    type: Date,
    required: true
  },
  checkout: {
    type: Date,
    required: true
  },
  roomType: {
    type: String,
    required: true
  },
  specialRequests: {
    type: String,
    default: ''
  },
  hotelName: { type: String, required: true } 
}, {
  timestamps: true
});

module.exports = mongoose.model('Booking', bookingSchema);
