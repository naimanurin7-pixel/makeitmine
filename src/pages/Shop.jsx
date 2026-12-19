
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaSlidersH, FaTimes } from "react-icons/fa";

const API_URL = "https://makeitmine-backend.onrender.com/api/products";

const categories = [
  "Apparel",
  "Drinkware",
  "Home & Decor",
  "Tech & Accessories",
  "Tote Bags",
  "Photo Frames",
];

const colors = [
  { name: "Warm White", style: "bg-white" },
  { name: "Oatmeal Beige", style: "bg-[#EAE8E5]" },
  { name: "Soft Blush", style: "bg-[#E7BDB6]" },
  { name: "Subtle Lavender", style: "bg-[#CAC0F1]" },
  { name: "Charcoal Black", style: "bg-black" },
];

const fallbackImages = {
  Apparel:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
  Drinkware:
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600",
  "Home & Decor":
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600",
  "Tech & Accessories":
    "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=600",
  "Tote Bags":
    "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600",
  "Photo Frames":
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600",
};

function matchesCategory(product, category) {
  const name = product.name?.toLowerCase() || "";

  if (category === "Tote Bags") {
    return name.includes("tote");
  }

  if (category === "Photo Frames") {
    return name.includes("frame");
  }

  if (category === "Apparel") {
    return product.category === "Apparel" && !name.includes("tote");
  }

  if (category === "Home & Decor") {
    return product.category === "Home & Decor" && !name.includes("frame");
  }

  return product.category === category;
}

function Shop() {
  const [searchParams] = useSearchParams();

  const initialCategory = searchParams.get("category");
  const validInitialCategory = categories.includes(initialCategory)
    ? [initialCategory]
    : [];

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] =
    useState(validInitialCategory);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedColor, setSelectedColor] = useState("All");
  const [sortBy, setSortBy] = useState("Popularity");

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    categories: validInitialCategory,
    maxPrice: 1000,
    color: "All",
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch products");
        }

        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        setProducts(
          productList.filter((product) => product.active !== false)
        );
      } catch (err) {
        setError(err.message || "Unable to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  function applyFilters() {
    setAppliedFilters({
      categories: selectedCategories,
      maxPrice,
      color: selectedColor,
    });

    setIsFilterOpen(false);
  }

  function resetFilters() {
    setSelectedCategories([]);
    setMaxPrice(1000);
    setSelectedColor("All");

    setAppliedFilters({
      categories: [],
      maxPrice: 1000,
      color: "All",
    });
  }

  let filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesSelectedCategories =
      appliedFilters.categories.length === 0 ||
      appliedFilters.categories.some((category) =>
        matchesCategory(product, category)
      );

    const matchesPrice =
      Number(product.price) <= appliedFilters.maxPrice;

    const matchesColor =
      appliedFilters.color === "All" ||
      !product.color ||
      product.color === "All" ||
      product.color === appliedFilters.color;

    return (
      matchesSearch &&
      matchesSelectedCategories &&
      matchesPrice &&
      matchesColor
    );
  });

  if (sortBy === "Price: Low to High") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "Price: High to Low") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === "Newest") {
    filteredProducts.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }

  const FilterContent = () => (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-black">Filters</h2>

        <button
          onClick={resetFilters}
          className="text-sm text-gray-500 transition hover:text-pink-600"
        >
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="mb-3 font-semibold text-black">Category</h3>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {categories.map((category) => (
            <label
              key={category}
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-600"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedCategories([
                      ...selectedCategories,
                      category,
                    ]);
                  } else {
                    setSelectedCategories(
                      selectedCategories.filter(
                        (item) => item !== category
                      )
                    );
                  }
                }}
                className="accent-pink-500"
              />

              {category}
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-3 font-semibold text-black">Price Range</h3>

        <p className="mb-2 text-sm text-gray-500">
          $10 – ${maxPrice}
        </p>

        <input
          type="range"
          min="10"
          max="1000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-pink-500"
        />
      </div>

      {/* Base Color */}
      <div>
        <h3 className="mb-3 font-semibold text-black">Base Color</h3>

        <div className="flex flex-wrap gap-3">
          {colors.map((color) => (
            <button
              key={color.name}
              type="button"
              title={color.name}
              aria-label={color.name}
              aria-pressed={selectedColor === color.name}
              onClick={() =>
                setSelectedColor(
                  selectedColor === color.name ? "All" : color.name
                )
              }
              className={`h-7 w-7 rounded-full border ${color.style} ${
                selectedColor === color.name
                  ? "ring-2 ring-pink-500 ring-offset-2"
                  : ""
              }`}
            />
          ))}
        </div>

        <p className="mt-2 text-xs text-gray-500">
          Selected: {selectedColor}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={resetFilters}
          className="flex-1 rounded-full border border-gray-300 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
        >
          Clear All
        </button>

        <button
          onClick={applyFilters}
          className="flex-1 rounded-full bg-black py-3 text-sm font-medium text-white transition hover:bg-pink-500"
        >
          Apply Filters
        </button>
      </div>
    </>
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">

      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-5 border-b border-pink-100 pb-6 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-black sm:text-3xl">
            All Customizable Products
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
            Select any blank canvas to upload your photos
            and preview your print in real time.
          </p>
        </div>

        {/* Search + Sort + Mobile Filter Icon */}
        <div className="flex w-full flex-row items-center gap-2 lg:w-auto">

          <input
            type="search"
            placeholder="Search T-shirts, mugs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 rounded-full border border-gray-200 px-3 py-3 text-xs outline-none focus:border-pink-400 sm:w-64 sm:flex-none sm:px-4 sm:text-sm"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-[34%] shrink-0 rounded-full border border-gray-200 bg-white px-2 py-3 text-xs outline-none focus:border-pink-400 sm:w-auto sm:px-4 sm:text-sm"
          >
            <option>Popularity</option>
            <option>Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>

          {/* Mobile Filter Icon */}
          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label="Open filters"
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-black shadow-sm transition hover:border-pink-400 hover:text-pink-600 lg:hidden"
          >
            <FaSlidersH size={17} />
          </button>
        </div>
      </div>

      {/* Product Count */}
      <div className="mb-5 lg:hidden">
        <p className="text-sm text-gray-500">
          {filteredProducts.length} products
        </p>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">

        {/* Desktop Filters */}
        <aside className="hidden flex-col gap-5 rounded-2xl border border-pink-100 bg-[#fff8fb] p-4 sm:p-6 lg:sticky lg:top-24 lg:col-span-3 lg:flex lg:self-start">
          <FilterContent />
        </aside>

        {/* Products */}
        <section className="min-w-0 lg:col-span-9">

          {loading ? (
            <p className="py-16 text-center text-gray-500">
              Loading products...
            </p>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-red-600">{error}</p>
              <p className="mt-2 text-sm text-gray-500">
                Please check whether your backend server is running.
              </p>
            </div>
          ) : (
            <>
              <p className="mb-4 hidden text-sm text-gray-500 lg:block">
                Showing {filteredProducts.length} products
              </p>

              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center">
                  <h2 className="text-xl font-semibold text-black">
                    No products found
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={resetFilters}
                    className="mt-4 rounded-full bg-black px-6 py-2 text-sm text-white transition hover:bg-pink-500"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">

                  {filteredProducts.map((product) => (
                    <article
                      key={product._id}
                      className="flex min-w-0 flex-col gap-2 rounded-xl border border-gray-200 bg-white p-2 transition hover:shadow-md sm:gap-3 sm:p-3"
                    >
                      <Link
                        to={`/product/${product._id}`}
                        className="block overflow-hidden rounded-lg"
                      >
                        <img
                          src={
                            product.images?.[0] ||
                            product.image ||
                            fallbackImages[product.category] ||
                            "https://placehold.co/400x500?text=Product"
                          }
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://placehold.co/400x500?text=Product";
                          }}
                          className="aspect-[4/5] w-full cursor-pointer object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0">
                        <Link
                          to={`/product/${product._id}`}
                          className="line-clamp-2 text-sm font-semibold text-black hover:text-pink-600 sm:text-base"
                        >
                          {product.name}
                        </Link>

                        <p className="mt-1 truncate text-xs text-gray-500">
                          {product.category}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-black">
                          ${Number(product.price).toFixed(2)}
                        </p>
                      </div>

                      <Link
                        to={`/product/${product._id}`}
                        className="mt-auto rounded-full bg-black px-2 py-2 text-center text-xs font-medium text-white transition hover:bg-pink-500 sm:text-sm"
                      >
                        Customize Now
                      </Link>
                    </article>
                  ))}

                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Compact Mobile Bottom Filter Popup */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          {/* Background Overlay */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setIsFilterOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/50"
          />

          {/* Compact Bottom Sheet */}
          <div className="animate-slide-up absolute bottom-0 left-0 w-full rounded-t-3xl bg-white px-4 pb-5 pt-3 shadow-2xl">

            {/* Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-300" />

            <div className="flex flex-col gap-4">

              {/* Heading + Reset + Close */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h2 className="text-lg font-bold text-black">
                  Filters
                </h2>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-sm text-gray-500 transition hover:text-pink-600"
                  >
                    Reset
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFilterOpen(false)}
                    aria-label="Close filters"
                    className="rounded-full bg-gray-100 p-2 text-gray-700 transition hover:bg-pink-100 hover:text-pink-600"
                  >
                    <FaTimes size={15} />
                  </button>
                </div>
              </div>

              {/* Category */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-black">
                  Category
                </h3>

                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {categories.map((category) => (
                    <label
                      key={category}
                      className="flex cursor-pointer items-center gap-2 text-xs text-gray-600"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCategories([
                              ...selectedCategories,
                              category,
                            ]);
                          } else {
                            setSelectedCategories(
                              selectedCategories.filter(
                                (item) => item !== category
                              )
                            );
                          }
                        }}
                        className="accent-pink-500"
                      />

                      {category}
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="mb-1 text-sm font-semibold text-black">
                  Price Range
                </h3>

                <p className="mb-1 text-xs text-gray-500">
                  $10 – ${maxPrice}
                </p>

                <input
                  type="range"
                  min="10"
                  max="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-pink-500"
                />
              </div>

              {/* Base Color */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-black">
                  Base Color
                </h3>

                <div className="flex flex-wrap gap-3">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      title={color.name}
                      aria-label={color.name}
                      aria-pressed={selectedColor === color.name}
                      onClick={() =>
                        setSelectedColor(
                          selectedColor === color.name ? "All" : color.name
                        )
                      }
                      className={`h-6 w-6 rounded-full border ${color.style} ${
                        selectedColor === color.name
                          ? "ring-2 ring-pink-500 ring-offset-2"
                          : ""
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Selected: {selectedColor}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={resetFilters}
                  className="flex-1 rounded-full border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                  Clear All
                </button>

                <button
                  onClick={applyFilters}
                  className="flex-1 rounded-full bg-black py-2.5 text-sm font-medium text-white transition hover:bg-pink-500"
                >
                  Apply Filters
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default Shop;
