
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("https://makeitmine-backend.onrender.com/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        setProducts(
          productList.filter((product) => product.active !== false)
        );
      } catch (err) {
        console.error("Product fetch error:", err);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="w-full bg-[#fff8fb] py-9 sm:py-12 md:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* HEADING */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between lg:mb-10">
          <div className="min-w-0">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[2px] text-pink-500 sm:text-sm sm:tracking-widest">
              Made just for you
            </p>

            <h2 className="text-2xl font-bold text-black sm:text-3xl md:text-4xl">
              Featured <span className="text-pink-500">Products</span>
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
              Our favourite picks, ready to make your memories special.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="w-full shrink-0 rounded-full border border-pink-400 px-5 py-3 text-sm font-medium text-pink-600 transition duration-300 hover:bg-pink-500 hover:text-white active:scale-[0.98] sm:w-auto sm:px-6"
          >
            View All Products →
          </button>
        </div>

        {/* LOADING / ERROR / EMPTY */}
        {loading ? (
          <p className="text-sm text-gray-500">Loading products...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-gray-500">
            No products available yet.
          </p>
        ) : (
          /* PRODUCT GRID */
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">

            {products.slice(0, 4).map((product) => {
              const productImage =
                product.images?.[0] || product.image || "";

              return (
                <div
                  key={product._id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-pink-100 bg-white p-2 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100 sm:rounded-2xl sm:p-3"
                >
                  {/* PRODUCT IMAGE */}
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-100 sm:rounded-xl">
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">
                        No image
                      </div>
                    )}
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="px-1 pb-1 pt-3 sm:pt-4">
                    <h3 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 text-xs font-medium text-gray-700 sm:text-sm">
                      From ${Number(product.price).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product._id}`)}
                      className="mt-3 w-full rounded-full bg-black py-2.5 text-xs font-medium text-white transition duration-300 hover:bg-pink-500 active:scale-[0.98] sm:mt-4 sm:py-3 sm:text-sm"
                    >
                      Customize Now
                    </button>
                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
