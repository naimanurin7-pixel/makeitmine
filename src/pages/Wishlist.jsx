
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaHeart, FaShoppingCart, FaTrash } from "react-icons/fa";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem("wishlist") || "[]"
      );
      setWishlist(Array.isArray(savedWishlist) ? savedWishlist : []);
    } catch {
      setWishlist([]);
    }
  }, []);

  const removeFromWishlist = (id) => {
    const updatedWishlist = wishlist.filter(
      (item) => item._id !== id
    );

    setWishlist(updatedWishlist);
    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

      {/* HEADER */}
      <div className="mb-8 sm:mb-10">
        <p className="mb-2 text-xs font-semibold tracking-widest text-pink-500 sm:text-sm">
          YOUR COLLECTION
        </p>

        <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
          My Wishlist
          <FaHeart className="text-xl text-pink-500 sm:text-2xl" />
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Your favourite products, all in one place.
        </p>
      </div>

      {/* EMPTY WISHLIST */}
      {wishlist.length === 0 ? (
        <div className="rounded-2xl border border-pink-100 bg-white px-4 py-14 text-center sm:py-20">
          <FaHeart className="mx-auto mb-5 text-4xl text-pink-200 sm:text-5xl" />

          <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Your wishlist is empty
          </h2>

          <p className="mb-6 mt-2 text-sm text-gray-500 sm:text-base">
            Save products you love and find them here.
          </p>

          <Link
            to="/shop"
            className="inline-block rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-pink-500"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <>
          <p className="mb-5 text-sm text-gray-500">
            {wishlist.length} {wishlist.length === 1 ? "product" : "products"} saved
          </p>

          {/* PRODUCT GRID */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">

            {wishlist.map((product) => (
              <div
                key={product._id}
                className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition hover:shadow-md sm:rounded-2xl"
              >
                {/* PRODUCT IMAGE */}
                <Link
                  to={`/product/${product.productId || product._id}`}
                  className="block overflow-hidden bg-gray-50"
                >
                  <img
                    src={
                      product.images?.[0] ||
                      product.image ||
                      "https://placehold.co/500x500?text=Product"
                    }
                    alt={product.name}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </Link>

                {/* PRODUCT DETAILS */}
                <div className="p-3 sm:p-4">
                  <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-gray-900 sm:text-base">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-gray-800 sm:text-base">
                    ${product.price}
                  </p>

                  {/* ACTION BUTTONS */}
                  <div className="mt-3 flex gap-2 sm:mt-4">

                    <Link
                      to={`/product/${product.productId || product._id}`}
                      className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-full bg-black px-2 py-2.5 text-xs font-medium text-white transition hover:bg-pink-500 sm:gap-2 sm:text-sm"
                    >
                      <span>View Product</span>
                      <FaShoppingCart className="shrink-0 text-xs" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product._id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-red-500 transition hover:border-red-200 hover:bg-red-50 sm:h-10 sm:w-10"
                      title="Remove from wishlist"
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <FaTrash className="text-xs" />
                    </button>

                  </div>
                </div>
              </div>
            ))}

          </div>
        </>
      )}
    </main>
  );
}

export default Wishlist;
