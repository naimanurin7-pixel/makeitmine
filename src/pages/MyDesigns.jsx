
import { useEffect, useState } from "react";

const API_URL = "https://makeitmine-backend.onrender.com/api/designs";

function MyDesigns() {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDesigns = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load designs");
      }

      const designList = Array.isArray(data)
        ? data
        : data.designs || [];

      setDesigns(designList);
    } catch (err) {
      console.error("Error fetching designs:", err);
      setError("Unable to load designs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  return (
    <section className="min-h-screen bg-[#fff8fb] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADING */}
        <div className="mb-8 text-center sm:mb-10">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-pink-500 sm:text-xs sm:tracking-[0.25em]">
            Made with creativity
          </p>

          <h1 className="text-2xl font-bold text-black sm:text-3xl md:text-4xl">
            Our <span className="text-pink-500">Designs</span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 sm:text-base">
            Explore our collection of creative designs, made to inspire
            your next personalized product.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-16 text-center sm:py-20">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-pink-100 border-t-pink-500" />
            <p className="text-sm text-gray-600">
              Loading designs...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-4 py-12 text-center sm:py-16">
            <p className="mb-4 text-sm text-red-500">{error}</p>

            <button
              type="button"
              onClick={fetchDesigns}
              className="rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-pink-500"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && designs.length === 0 && (
          <div className="rounded-2xl border border-pink-100 bg-white px-4 py-12 text-center sm:px-6 sm:py-16">
            <h2 className="text-lg font-semibold text-gray-800 sm:text-xl">
              No designs available yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Our designs will appear here soon. Please check back later!
            </p>
          </div>
        )}

        {/* DESIGN GALLERY */}
        {!loading && !error && designs.length > 0 && (
          <>
            <p className="mb-4 text-xs text-gray-500 sm:text-sm">
              {designs.length} {designs.length === 1 ? "design" : "designs"} available
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
              {designs.map((design) => (
                <article
                  key={design._id}
                  className="group overflow-hidden rounded-xl border border-pink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:rounded-2xl"
                >
                  {/* IMAGE */}
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={design.image}
                      alt={design.title || "MakeItMine design"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  {/* DETAILS */}
                  <div className="p-3 sm:p-4">
                    <h2 className="truncate text-xs font-semibold text-gray-900 sm:text-sm">
                      {design.title}
                    </h2>

                    {design.description && (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-gray-600 sm:text-xs sm:leading-5">
                        {design.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

      </div>
    </section>
  );
}

export default MyDesigns;
