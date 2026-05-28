const Product = require("../model/Product");


// GET all products
exports.getProducts = async (req, res) => {

  const products = await Product.find();

  res.json(products);
};


// GET single product
exports.getProductById = async (req, res) => {

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json(product);
};


// CREATE product
exports.createProduct = async (req, res) => {

  const product = new Product(req.body);

  const savedProduct = await product.save();

  res.status(201).json(savedProduct);
};

exports.updateProduct = async (req, res) => {

  try {

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }

};


exports.deleteProduct = async (req, res) => {

  try {

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }

};