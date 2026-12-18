
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "https://makeitmine-backend.onrender.com/api";

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
          throw new Error("Could not load categories");
        }

        const data = await response.json();

        setCategories(
          Array.isArray(data) ? data : data.categories || []
        );
      } catch (err) {
        console.error("Category fetch error:", err);
        setError("Unable to load categories.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="w-full bg-[#fff8fb] py-9 sm:py-12 md:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* HEADING */}
        <div className="mb-6 sm:mb-9 lg:mb-10">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[2px] text-pink-600 sm:text-sm sm:tracking-[3px]">
            Find your canvas
          </p>

          <h2 className="text-2xl font-bold text-black sm:text-3xl md:text-4xl">
            Shop by <span className="text-pink-600">Category</span>
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500 sm:mt-3 sm:text-base md:text-lg">
            Pick a blank canvas crafted for crisp, lasting photo reproduction.
          </p>
        </div>

        {/* LOADING / ERROR / EMPTY */}
        {loading ? (
          <p className="text-sm text-gray-500 sm:text-base">
            Loading categories...
          </p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-gray-500">
            No categories available yet.
          </p>
        ) : (
          /* CATEGORY GRID */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 lg:gap-6">

            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/shop?category=${encodeURIComponent(category.name)}`}
                className="group min-w-0 overflow-hidden rounded-xl border border-pink-100 bg-white p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100 active:scale-[0.98] sm:rounded-2xl sm:p-3"
              >
                {/* CATEGORY IMAGE */}
                {category.image ? (
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-pink-50 sm:rounded-xl">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-pink-50 text-xs text-pink-300 sm:rounded-xl sm:text-sm">
                    No image
                  </div>
                )}

                {/* CATEGORY NAME */}
                <div className="flex min-w-0 items-center justify-between gap-1 px-1 pb-1 pt-2.5 sm:pt-4">
                  <h3 className="truncate text-sm font-semibold text-black transition-colors group-hover:text-pink-600 sm:text-base md:text-lg">
                    {category.name}
                  </h3>

                  <span className="hidden shrink-0 text-lg text-pink-500 transition-transform group-hover:translate-x-1 sm:block">
                    →
                  </span>
                </div>
              </Link>
            ))}

          </div>
        )}
      </div>
    </section>
  );
}

export default CategorySection;
