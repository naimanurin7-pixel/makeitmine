
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const CustomerPhoto = require("../models/CustomerPhoto");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const cloudinary = require("../config/cloudinary");
const upload = require("../middleware/upload");


// ========================================
// UPLOAD MULTIPLE PRODUCT IMAGES (ADMIN)
// ========================================

router.post(
  "/upload-images",
  authMiddleware,
  adminMiddleware,
  upload.array("images", 10),
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: "Please select images",
        });
      }

      const imageUrls = [];

      for (const file of req.files) {
        const base64Image = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

        const result = await cloudinary.uploader.upload(base64Image, {
          folder: "makeitmine/products",
        });

        imageUrls.push(result.secure_url);
      }

      return res.status(201).json({
        message: "Images uploaded successfully",
        imageUrls,
      });
    } catch (error) {
      console.error("Multiple image upload error:", error);

      return res.status(500).json({
        message: "Image upload failed",
        error: error.message,
      });
    }
  }
);


// ========================================
// UPLOAD SINGLE PRODUCT IMAGE (ADMIN)
// ========================================

router.post(
  "/upload-image",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select an image",
        });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64Image, {
        folder: "makeitmine/products",
      });

      return res.status(201).json({
        message: "Image uploaded successfully",
        imageUrl: result.secure_url,
      });
    } catch (error) {
      console.error("Product image upload error:", error);

      return res.status(500).json({
        message: "Image upload failed",
        error: error.message,
      });
    }
  }
);


// ========================================
// UPLOAD CUSTOMER PHOTO
// ========================================

router.post(
  "/upload-customer-photo",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select an image",
        });
      }

      const { productId, designDetails } = req.body;

      if (!productId) {
        return res.status(400).json({
          message: "Product ID is required",
        });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64Image, {
        folder: "makeitmine/customer-photos",
      });

      const savedPhoto = await CustomerPhoto.create({
        customer: req.userId,
        product: product._id,
        imageUrl: result.secure_url,
        publicId: result.public_id,
        designDetails: designDetails
          ? JSON.parse(designDetails)
          : {},
      });

      return res.status(201).json({
        message: "Customer photo uploaded and saved successfully",
        customerPhoto: savedPhoto,
      });
    } catch (error) {
      console.error("Customer photo upload error:", error);

      return res.status(500).json({
        message: "Customer photo upload failed",
        error: error.message,
      });
    }
  }
);


// ========================================
// UPLOAD COMBINED CUSTOMIZED PRODUCT PREVIEW
// ========================================

router.post(
  "/upload-design-preview",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a preview image",
        });
      }

      const { productId } = req.body;

      if (!productId) {
        return res.status(400).json({
          message: "Product ID is required",
        });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64Image, {
        folder: "makeitmine/design-previews",
      });

      return res.status(201).json({
        message: "Design preview uploaded successfully",
        previewImage: result.secure_url,
      });
    } catch (error) {
      console.error("Design preview upload error:", error);

      return res.status(500).json({
        message: "Design preview upload failed",
        error: error.message,
      });
    }
  }
);


// ========================================
// GET ALL PRODUCTS (SEARCH / FILTER / SORT)
// ========================================

router.get("/", async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      active,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    if (category) {
      filter.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }

    if (active !== undefined) {
      filter.active = active === "true";
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    let sortOption = { createdAt: -1 };

    if (sort === "low") {
      sortOption = { price: 1 };
    } else if (sort === "high") {
      sortOption = { price: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    }

    const currentPage = Math.max(Number(page) || 1, 1);
    const currentLimit = Math.min(
      Math.max(Number(limit) || 12, 1),
      100
    );

    const skip = (currentPage - 1) * currentLimit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(currentLimit),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      products,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / currentLimit),
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
});


// ========================================
// GET SINGLE PRODUCT
// ========================================

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      message: "Failed to fetch product",
      error: error.message,
    });
  }
});


// ========================================
// ADD PRODUCT (ADMIN)
// ========================================

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        image,
        images,
        category,
        active,
      } = req.body;

      if (!name || !description || price === undefined) {
        return res.status(400).json({
          message: "Name, description and price are required",
        });
      }

      const productImages = Array.isArray(images)
        ? images
        : image
          ? [image]
          : [];

      const product = await Product.create({
        name,
        description,
        price: Number(price),
        image: productImages[0] || image || "",
        images: productImages,
        category,
        active: active !== undefined ? active : true,
      });

      return res.status(201).json({
        message: "Product added successfully",
        product,
      });
    } catch (error) {
      console.error("Add product error:", error);

      return res.status(500).json({
        message: "Failed to add product",
        error: error.message,
      });
    }
  }
);


// ========================================
// UPDATE PRODUCT (ADMIN)
// ========================================

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        image,
        images,
        category,
        active,
      } = req.body;

      const updateData = {
        name,
        description,
        category,
        active,
      };

      if (price !== undefined) {
        updateData.price = Number(price);
      }

      if (images !== undefined || image !== undefined) {
        const productImages = Array.isArray(images)
          ? images
          : image
            ? [image]
            : [];

        updateData.images = productImages;
        updateData.image = productImages[0] || "";
      }

      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const product = await Product.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      return res.status(200).json({
        message: "Product updated successfully",
        product,
      });
    } catch (error) {
      console.error("Update product error:", error);

      return res.status(500).json({
        message: "Failed to update product",
        error: error.message,
      });
    }
  }
);


// ========================================
// DELETE PRODUCT (ADMIN)
// ========================================

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      return res.status(200).json({
        message: "Product deleted successfully",
      });
    } catch (error) {
      console.error("Delete product error:", error);

      return res.status(500).json({
        message: "Failed to delete product",
        error: error.message,
      });
    }
  }
);


module.exports = router;
