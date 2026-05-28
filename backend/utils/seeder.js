const Product = require("../model/Product");
const products = require("./data");

const seedProducts = async () => {
  try {

    const count = await Product.countDocuments();

    if (count === 0) {
      await Product.insertMany(products);
      console.log("Products automatically inserted");
    } else {
      console.log("Products already exist");
    }

  } catch (error) {
    console.log(error);
  }
};

module.exports = seedProducts;