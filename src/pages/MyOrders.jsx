
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login to view your orders.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          "https://makeitmine-backend.onrender.com/api/orders/my-orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(Array.isArray(data) ? data : data.orders || []);
      } catch (err) {
        setError(err.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
        <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-pink-100 border-t-pink-500" />
        <p className="text-sm text-gray-500">Loading your orders...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fff8fb] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-7 sm:mb-9">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-pink-500">
            Your purchases
          </p>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            View and track your MakeItMine orders.
          </p>
        </div>

        {/* ERROR */}
        {error ? (
          <div className="rounded-2xl border border-pink-100 bg-white px-4 py-10 text-center sm:p-10">
            <p className="mb-5 text-sm text-red-500">{error}</p>

            <Link
              to="/login"
              className="inline-block rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-pink-500"
            >
              Login
            </Link>
          </div>
        ) : orders.length === 0 ? (
          /* EMPTY ORDERS */
          <div className="rounded-2xl border border-pink-100 bg-white px-4 py-12 text-center sm:px-8 sm:py-16">
            <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
              No orders yet
            </h2>

            <p className="mb-6 mt-2 text-sm text-gray-500">
              Your orders will appear here after you place one.
            </p>

            <Link
              to="/shop"
              className="inline-block rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-pink-500"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          /* ORDER LIST */
          <div className="space-y-4 sm:space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:p-6"
              >

                {/* ORDER ID AND STATUS */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Order ID
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-gray-900 sm:text-base">
                      #{order._id}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="mb-2 text-xs text-gray-500 sm:text-sm">
                      Order Status
                    </p>

                    <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium capitalize text-yellow-800 sm:text-sm">
                      {order.orderStatus || "Pending"}
                    </span>
                  </div>

                </div>

                {/* ORDER ITEMS */}
                <div className="my-4 space-y-3 border-y border-gray-100 py-4 sm:my-5">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={item._id || index}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <span className="min-w-0 break-words text-gray-700">
                        {item.product?.name || "Product"} × {item.quantity}
                      </span>

                      <span className="shrink-0 whitespace-nowrap font-medium text-gray-900">
                        ${(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* PAYMENT AND TOTAL */}
                <div className="flex flex-wrap items-end justify-between gap-4">

                  <div>
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Payment Status
                    </p>

                    <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                      {order.paymentStatus || "Pending"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Order Total
                    </p>

                    <p className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </p>
                  </div>

                </div>

                {/* ORDER DATE */}
                <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
                  Placed on:{" "}
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString()
                    : "Date unavailable"}
                </p>

              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}

export default MyOrders;
