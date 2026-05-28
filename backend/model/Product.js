const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  rate: Number,
  count: Number
});

const productSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  price: {
    type: Number,
    required: true
  },

  description: String,

  category: String,

  image: String,

  stock: {
    type: Number,
    default: 0
  },

  rating: ratingSchema

}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);