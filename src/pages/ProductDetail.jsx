
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = "https://makeitmine-backend.onrender.com/api/products";

const fallbackImages = {
  Apparel:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
  Drinkware:
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800",
  "Home & Decor":
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800",
  "Tech & Accessories":
    "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=800",
};

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("Warm White");
  const [selectedSize, setSelectedSize] = useState("M");

  const colors = [
    { name: "Warm White", className: "bg-white" },
    { name: "Oatmeal Beige", className: "bg-[#EAE8E5]" },
    { name: "Soft Blush", className: "bg-[#E7BDB6]" },
    { name: "Subtle Lavender", className: "bg-[#CAC0F1]" },
    { name: "Charcoal Black", className: "bg-black" },
  ];

  const sizes = ["XS", "S", "M", "L", "XL"];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setSelectedImage("");

        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product || data);
      } catch (err) {
        setError(err.message || "Unable to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleCustomize = () => {
    navigate("/customize", {
      state: {
        product,
        selectedColor,
        selectedSize,
      },
    });
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <p className="text-gray-500">Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2 className="text-xl font-bold sm:text-2xl">
          Product not found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "This product is not available."}
        </p>

        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm text-white transition hover:bg-pink-500"
        >
          Back to Shop
        </Link>
      </main>
    );
  }

  // Get all available product images
  const productImages =
    product.images?.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : [
          fallbackImages[product.category] ||
            "https://placehold.co/800x900?text=Product",
        ];

  const mainImage = selectedImage || productImages[0];
  const isApparel = product.category === "Apparel";

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-1 text-xs leading-relaxed text-gray-500 sm:mb-8 sm:text-sm">
        <Link to="/" className="transition hover:text-pink-500">
          Home
        </Link>
        <span>/</span>

        <Link to="/shop" className="transition hover:text-pink-500">
          Shop
        </Link>
        <span>/</span>

        <span>{product.category}</span>
        <span>/</span>

        <span className="break-words text-black">
          {product.name}
        </span>
      </div>

      {/* Product Layout */}
      <div className="grid grid-cols-1 items-start gap-7 md:gap-10 lg:grid-cols-2 lg:gap-12">

        {/* Product Image Gallery */}
        <div className="min-w-0">

          {/* Main Image */}
          <div className="overflow-hidden rounded-2xl bg-[#fff8fb]">
            <img
              src={mainImage}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/800x900?text=Product";
              }}
              className="aspect-[4/5] w-full rounded-2xl object-cover"
            />
          </div>

          {/* Image Thumbnails */}
          {productImages.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2 sm:mt-4 sm:gap-3">
              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={mainImage === image}
                  className={`overflow-hidden rounded-lg border-2 transition ${
                    mainImage === image
                      ? "border-pink-500"
                      : "border-gray-200 hover:border-pink-300"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">

          <div>
            <span className="inline-block rounded-full bg-pink-100 px-3 py-1 text-xs text-pink-700">
              {product.category}
            </span>

            <h1 className="mt-4 break-words text-2xl font-bold text-black sm:mt-5 sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>

            <p className="mt-3 text-xl font-semibold text-black sm:mt-4 sm:text-2xl">
              ${Number(product.price).toFixed(2)}
              <span className="text-sm font-normal text-gray-500">
                {" "}base price
              </span>
            </p>

            <p className="mt-3 text-sm leading-7 text-gray-500 sm:mt-4 sm:text-base">
              {product.description}
            </p>
          </div>

          {/* Color Selection */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-black sm:text-base">
              Color:{" "}
              <span className="font-normal text-gray-500">
                {selectedColor}
              </span>
            </h3>

            <div className="flex flex-wrap gap-3">
              {colors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={color.name}
                  aria-pressed={selectedColor === color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={`h-8 w-8 rounded-full border transition sm:h-9 sm:w-9 ${color.className} ${
                    selectedColor === color.name
                      ? "border-black border-2 ring-2 ring-pink-200 ring-offset-2"
                      : "border-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Size Selection */}
          {isApparel && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-black sm:text-base">
                Size
              </h3>

              <div className="grid max-w-sm grid-cols-5 gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`rounded-lg border py-2.5 text-sm transition sm:py-3 ${
                      selectedSize === size
                        ? "border-pink-500 bg-pink-50 font-semibold text-pink-600"
                        : "border-gray-300 hover:border-pink-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customize Button */}
          <div>
            <button
              onClick={handleCustomize}
              className="w-full rounded-full bg-black px-5 py-3.5 text-sm font-medium text-white transition hover:bg-pink-500 sm:py-4 sm:text-base"
            >
              ✨ Personalize This Product
            </button>

            <p className="mt-3 text-center text-xs leading-relaxed text-gray-500 sm:text-sm">
              Upload photos, add text, and preview your print in our studio.
            </p>
          </div>

          {/* Product Details */}
          <div className="flex flex-col gap-5 rounded-2xl border border-pink-100 bg-[#fff8fb] p-4 sm:p-5">

            <div>
              <h3 className="text-sm font-semibold text-black sm:text-base">
                Product Details
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {product.description}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-black sm:text-base">
                Category
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {product.category}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-black sm:text-base">
                Availability
              </h3>

              <p className="mt-2 text-sm text-green-600">
                {product.active
                  ? "Available"
                  : "Currently unavailable"}
              </p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;
