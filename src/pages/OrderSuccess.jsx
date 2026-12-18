
import { Link } from "react-router-dom";

function OrderSuccess() {
  let order = null;

  try {
    order = JSON.parse(localStorage.getItem("lastOrder") || "null");
  } catch {
    order = null;
  }

  const items = order?.cartItems || order?.items || [];

  const total = Number(
    order?.total ?? order?.totalAmount ?? 0
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8fb] px-4 py-8 sm:px-6 sm:py-12">

      <div className="w-full max-w-xl rounded-2xl border border-pink-100 bg-white p-5 text-center shadow-sm sm:p-8 md:p-10">

        {/* SUCCESS ICON */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600 sm:mb-6 sm:h-20 sm:w-20 sm:text-4xl">
          ✓
        </div>

        {/* SUCCESS MESSAGE */}
        <h1 className="mb-3 text-2xl font-bold leading-tight text-black sm:text-3xl">
          Order Placed Successfully!
        </h1>

        <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-gray-500 sm:mb-8 sm:text-base">
          Thank you for choosing MakeItMine. Your order has been placed successfully.
        </p>

        {order ? (
          <div className="mb-6 rounded-xl bg-[#fff8fb] p-4 text-left sm:p-5">

            {/* ORDER NUMBER */}
            <p className="text-xs text-gray-500 sm:text-sm">
              Your order number
            </p>

            <p className="mb-5 break-all text-lg font-bold text-black sm:text-xl">
              #{order.orderNumber || order._id || "N/A"}
            </p>

            {/* ORDER SUMMARY */}
            <h2 className="mb-4 text-base font-semibold text-black sm:text-lg">
              Order Summary
            </h2>

            {items.length > 0 ? (
              <div className="flex flex-col gap-3">
                {items.map((item, index) => (
                  <div
                    key={item._id || item.id || index}
                    className="flex min-w-0 items-start justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 break-words text-gray-700">
                      {item.name || item.product?.name || "Product"} ×{" "}
                      {item.quantity || 1}
                    </span>

                    <span className="shrink-0 whitespace-nowrap font-medium text-black">
                      $
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 1)
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No product details available.
              </p>
            )}

            {/* TOTAL */}
            <div className="my-4 border-t border-pink-200" />

            <div className="flex justify-between gap-3 text-base font-bold text-black sm:text-lg">
              <span>Order Total</span>
              <span className="shrink-0">${total.toFixed(2)}</span>
            </div>

            {/* SHIPPING */}
            {order.shippingMethod && (
              <p className="mt-4 text-xs text-gray-500 sm:text-sm">
                Shipping:{" "}
                <span className="font-medium capitalize text-gray-700">
                  {order.shippingMethod}
                </span>
              </p>
            )}

            {/* ORDER DATE */}
            <p className="mt-3 break-words text-xs text-gray-500">
              Order date:{" "}
              {order.orderDate
                ? new Date(order.orderDate).toLocaleString()
                : "Recently"}
            </p>
          </div>
        ) : (
          <p className="mb-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
            No recent order details found.
          </p>
        )}

        {/* CONTINUE SHOPPING */}
        <Link
          to="/shop"
          className="block w-full rounded-full bg-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-pink-500 sm:text-base"
        >
          Continue Shopping
        </Link>

        {/* HOME */}
        <Link
          to="/"
          className="mt-4 inline-block text-sm text-gray-600 underline underline-offset-4 transition hover:text-pink-500"
        >
          Back to Home
        </Link>

      </div>
    </main>
  );
}

export default OrderSuccess;
