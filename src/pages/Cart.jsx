
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Cart() {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedItems = JSON.parse(
        localStorage.getItem("cartItems") || "[]"
      );

      return Array.isArray(savedItems) ? savedItems : [];
    } catch {
      return [];
    }
  });

  // Save cart whenever it changes.
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // Update quantity.
  function updateQuantity(index, change) {
    setCartItems((items) =>
      items.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: Math.max(
                1,
                Number(item.quantity || 1) + change
              ),
            }
          : item
      )
    );
  }

  // Remove item.
  function removeItem(index) {
    setCartItems((items) => items.filter((_, i) => i !== index));
  }

  // Price calculations.
  // item.price already includes the printing charge from Customize.jsx.
  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 1),
    0
  );

  // Printing charges are already included in each customized item's price.
  const printingCharges = 0;

  const shipping = cartItems.length > 0 ? 6 : 0;

  const total = subtotal + printingCharges + shipping;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      {/* PAGE HEADING */}
      <h1 className="mb-6 text-2xl font-bold text-black sm:mb-8 sm:text-3xl">
        Your Shopping Cart ({cartItems.length})
      </h1>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* CART ITEMS */}
        <section className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          {cartItems.length === 0 ? (
            <div className="rounded-2xl border border-pink-100 bg-[#fff8fb] px-4 py-12 text-center sm:px-8 sm:py-16">
              <h2 className="mb-3 text-xl font-semibold text-black">
                Your cart is empty
              </h2>

              <p className="mb-5 text-sm text-gray-500">
                Start creating something unique!
              </p>

              <Link
                to="/shop"
                className="inline-block rounded-full bg-black px-6 py-3 text-sm text-white transition hover:bg-pink-500"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            cartItems.map((item, index) => (
              <article
                key={`${item.productId || item.id || item.name}-${index}`}
                className="flex min-w-0 flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-3 sm:flex-row sm:gap-5 sm:p-4"
              >
                {/* SINGLE COMBINED PRODUCT PREVIEW */}
                <div className="flex shrink-0 items-start">
                  <img
                    src={
                      item.previewImage ||
                      item.image ||
                      "https://placehold.co/300x350?text=Product"
                    }
                    alt={`${item.name} customized preview`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/300x350?text=Preview+Not+Found";
                    }}
                    className="h-32 w-28 rounded-xl border border-gray-100 bg-gray-50 object-contain sm:h-40 sm:w-36"
                  />
                </div>

                {/* PRODUCT DETAILS */}
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="break-words text-base font-semibold text-black sm:text-lg">
                    {item.name}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
                    {item.size && `Size: ${item.size}`}
                    {item.size && item.color && " · "}
                    {item.color && `Color: ${item.color}`}
                  </p>

                  {item.placement && (
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Placement: {item.placement}
                    </p>
                  )}

                  {item.printSize && (
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Print Size: {item.printSize}
                    </p>
                  )}

                  {item.designText && (
                    <p className="break-words text-xs text-gray-500 sm:text-sm">
                      Design Text: {item.designText}
                    </p>
                  )}

                  {item.photoFilter && (
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Photo Filter: {item.photoFilter}
                    </p>
                  )}

                  {/* QUANTITY AND PRICE */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 rounded-full border border-gray-200 px-3 py-2">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(index, -1)}
                        className="px-1 text-lg text-gray-600 hover:text-pink-500"
                      >
                        -
                      </button>

                      <span className="min-w-4 text-center text-sm">
                        {item.quantity || 1}
                      </span>

                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(index, 1)}
                        className="px-1 text-lg text-gray-600 hover:text-pink-500"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-black sm:text-base">
                      $
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 1)
                      ).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-xs text-red-500 transition hover:text-red-700 sm:text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* ORDER SUMMARY */}
        <aside className="h-fit rounded-2xl border border-pink-100 bg-[#fff8fb] p-4 sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
          <h2 className="mb-5 text-lg font-semibold text-black sm:text-xl">
            Order Summary
          </h2>

          <div className="flex flex-col gap-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Products subtotal
              </span>

              <span className="shrink-0">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Printing charges
              </span>

              <span className="shrink-0">
                Included in product price
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">
                Standard shipping
              </span>

              <span className="shrink-0">
                ${shipping.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t border-pink-200 pt-4 text-base font-bold sm:text-lg">
              <span>Total</span>

              <span className="shrink-0">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>

          <Link
            to="/checkout"
            aria-disabled={cartItems.length === 0}
            className={`mt-6 block w-full rounded-full py-3 text-center text-sm font-medium transition ${
              cartItems.length === 0
                ? "pointer-events-none bg-gray-300 text-gray-500"
                : "bg-black text-white hover:bg-pink-500"
            }`}
          >
            Proceed to Checkout
          </Link>

          <Link
            to="/shop"
            className="mt-4 block text-center text-sm text-gray-600 underline transition hover:text-pink-500"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}

export default Cart;
