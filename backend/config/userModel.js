const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  birthDate: String,
  birthTime: String,
  birthPlace: String,
  risingSign: String,
  venusSign: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("User", userSchema);
