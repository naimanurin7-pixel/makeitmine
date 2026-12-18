
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Checkout() {
  const navigate = useNavigate();

  const [cartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cartItems")) || [];
    } catch {
      return [];
    }
  });

  const [shippingMethod, setShippingMethod] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });

  function handleChange(e) {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  }

  // Price calculations (display estimate only)
  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const printingCharges = cartItems.reduce(
    (sum, item) =>
      sum + (item.designText || item.uploadedPhoto ? 6 : 0),
    0
  );

  const shipping =
    cartItems.length === 0 ? 0 : shippingMethod === "express" ? 14 : 6;

  const total = subtotal + printingCharges + shipping;

  // Create order and open Razorpay
  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login before placing your order.");
      navigate("/login");
      return;
    }

    if (!window.Razorpay) {
      setError("Payment system is not loaded. Please refresh the page.");
      return;
    }

    const shippingAddress = [
      customer.address,
      customer.city,
      customer.state,
      customer.zipCode,
    ].join(", ");

    const invalidItem = cartItems.find(
      (item) =>
        !item.productId ||
        !/^[0-9a-fA-F]{24}$/.test(item.productId)
    );

    if (invalidItem) {
      setError(
        "A cart product has an invalid product ID. Please add it again from the Shop."
      );
      return;
    }

    const orderData = {
      items: cartItems.map((item) => ({
        productId: item.productId,
        variant: item.variant || undefined,
        quantity: Number(item.quantity || 1),
        previewImage: item.previewImage || "",
        uploadedPhoto: item.uploadedPhoto || "",
        designDetails: {
          placement: item.placement,
          printSize: item.printSize,
          productColor: item.color,
          size: item.size,
          designText: item.designText,
          textColor: item.textColor,
          fontSize: item.fontSize,
          photoFilter: item.photoFilter,
          photoPosition: item.photoPosition,
          textPosition: item.textPosition,
          photoScale: item.photoScale,
          photoRotation: item.photoRotation,
          textRotation: item.textRotation,
        },
      })),
      shippingAddress,
      shippingMethod,
    };

    try {
      setLoading(true);

      // 1. Create Razorpay order on backend
      const response = await fetch(
        "https://makeitmine-backend.onrender.com/api/payments/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(orderData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create payment order.");
      }

      if (!data.savedOrder?._id || !data.razorpayOrder?.id || !data.keyId) {
        throw new Error("Invalid payment order response from server.");
      }

      // 2. Open Razorpay checkout
      const options = {
        key: data.keyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: "MakeItMine",
        description: "Custom products order",
        order_id: data.razorpayOrder.id,

        prefill: {
          name: customer.fullName,
          email: customer.email,
          contact: customer.phone,
        },

        theme: {
          color: "#ec4899",
        },

        // 3. Verify payment on backend
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch(
              "https://makeitmine-backend.onrender.com/api/payments/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  ...paymentResponse,
                  orderId: data.savedOrder._id,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.message || "Payment verification failed."
              );
            }

            // 4. Save verified order
            const savedOrder = {
              ...verifyData.order,
              orderNumber: verifyData.order._id,
              customer,
              items: cartItems,
              subtotal,
              printingCharges,
              shipping,
              total: verifyData.order.totalAmount,
              shippingMethod,
              orderDate: new Date().toLocaleDateString(),
            };

            localStorage.setItem(
              "lastOrder",
              JSON.stringify(savedOrder)
            );

            // Clear cart only after successful verification
            localStorage.removeItem("cartItems");

            navigate("/order-success");
          } catch (error) {
            setError(
              error.message || "Payment verification failed."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setError("Payment was cancelled. Your cart is still saved.");
            setLoading(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);

      paymentObject.on("payment.failed", function (paymentError) {
        setError(
          paymentError.error?.description ||
            "Payment failed. Please try again."
        );
        setLoading(false);
      });

      paymentObject.open();

    } catch (error) {
      setError(error.message || "Something went wrong.");
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-1 focus:ring-pink-200";

  const sectionClass =
    "rounded-2xl border border-pink-100 bg-white p-4 sm:p-6";

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-pink-100 pb-5 sm:mb-9">
        <Link
          to="/cart"
          className="text-xs text-gray-600 transition hover:text-pink-500 sm:text-sm"
        >
          ← Back to Cart
        </Link>

        <Link to="/" className="text-xl font-bold text-black sm:text-2xl">
          MakeIt<span className="text-pink-500">Mine.</span>
        </Link>

        <span className="text-xs text-gray-500 sm:text-sm">
          Secure Checkout
        </span>
      </div>

      <h1 className="mb-6 text-3xl font-bold text-black sm:mb-10 sm:text-4xl">
        Checkout
      </h1>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-pink-100 bg-[#fff8fb] px-4 py-12 text-center sm:px-8 sm:py-16">
          <h2 className="mb-3 text-xl font-semibold text-black">
            Your cart is empty
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Add some products before proceeding to checkout.
          </p>

          <Link
            to="/shop"
            className="inline-block rounded-full bg-black px-6 py-3 text-sm text-white transition hover:bg-pink-500"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8"
        >

          {/* Customer and Delivery Details */}
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-7 lg:gap-6">

            {/* Customer Information */}
            <section className={sectionClass}>
              <h2 className="mb-5 text-lg font-semibold text-black sm:text-xl">
                1. Customer Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["fullName", "Full name", "text"],
                  ["email", "Email address", "email"],
                  ["phone", "Phone number", "tel"],
                ].map(([name, label, type]) => (
                  <label
                    key={name}
                    className={`flex min-w-0 flex-col gap-2 ${
                      name === "fullName" ? "sm:col-span-2" : ""
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-700">
                      {label}
                    </span>

                    <input
                      name={name}
                      type={type}
                      value={customer[name]}
                      onChange={handleChange}
                      required
                      autoComplete={
                        name === "fullName"
                          ? "name"
                          : name === "email"
                          ? "email"
                          : "tel"
                      }
                      className={inputClass}
                      placeholder={`Enter ${label.toLowerCase()}`}
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* Delivery Address */}
            <section className={sectionClass}>
              <h2 className="mb-5 text-lg font-semibold text-black sm:text-xl">
                2. Delivery Address
              </h2>

              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-gray-700">
                    Street address
                  </span>

                  <input
                    name="address"
                    value={customer.address}
                    onChange={handleChange}
                    required
                    autoComplete="street-address"
                    className={inputClass}
                    placeholder="Enter your street address"
                  />
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    ["city", "City"],
                    ["state", "State"],
                    ["zipCode", "PIN Code"],
                  ].map(([name, label]) => (
                    <label
                      key={name}
                      className="flex min-w-0 flex-col gap-2"
                    >
                      <span className="text-sm font-medium text-gray-700">
                        {label}
                      </span>

                      <input
                        name={name}
                        value={customer[name]}
                        onChange={handleChange}
                        required
                        maxLength={name === "zipCode" ? 6 : undefined}
                        pattern={
                          name === "zipCode" ? "[0-9]{6}" : undefined
                        }
                        inputMode={
                          name === "zipCode" ? "numeric" : "text"
                        }
                        autoComplete={
                          name === "zipCode"
                            ? "postal-code"
                            : name === "city"
                            ? "address-level2"
                            : "address-level1"
                        }
                        className={inputClass}
                        placeholder={label}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section className={sectionClass}>
              <h2 className="mb-5 text-lg font-semibold text-black sm:text-xl">
                3. Shipping Method
              </h2>

              <div className="flex flex-col gap-3">
                {[
                  ["standard", "Standard Shipping", "5–7 business days", 6],
                  ["express", "Express Shipping", "2–3 business days", 14],
                ].map(([value, label, description, price]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 p-3 transition sm:p-4 ${
                      shippingMethod === value
                        ? "border-pink-500 bg-pink-50"
                        : "border-gray-200 hover:border-pink-200"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        value={value}
                        checked={shippingMethod === value}
                        onChange={() => setShippingMethod(value)}
                        className="shrink-0 accent-pink-500"
                      />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-black sm:text-base">
                          {label}
                        </p>

                        <p className="text-xs text-gray-500 sm:text-sm">
                          {description}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-black">
                      ₹{price}.00
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <section className={sectionClass}>
              <h2 className="mb-3 text-lg font-semibold text-black sm:text-xl">
                4. Payment Method
              </h2>

              <p className="text-sm text-gray-600">
                Online Payment – Razorpay
              </p>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Pay securely using UPI, cards, net banking or other available methods.
              </p>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit min-w-0 rounded-2xl border border-pink-100 bg-[#fff8fb] p-4 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">

            <h2 className="mb-5 text-lg font-semibold text-black sm:text-xl">
              Customized Order Preview
            </h2>

            {/* Product List */}
            <div className="mb-5 flex flex-col gap-3">
              {cartItems.map((item, index) => (
                <div
                  key={`${item.productId || item.id || item.name}-${index}`}
                  className="flex min-w-0 items-center gap-3 rounded-xl bg-white p-3"
                >
                  <img
                    src={
                      item.image ||
                      "https://placehold.co/300x350?text=Product"
                    }
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/300x350?text=Product";
                    }}
                    className="h-16 w-14 shrink-0 rounded-lg bg-gray-100 object-cover sm:h-20 sm:w-16"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-black">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.size} {item.color && `· ${item.color}`}
                    </p>

                    {item.placement && (
                      <p className="text-xs text-gray-500">
                        {item.placement}
                      </p>
                    )}

                    {item.designText && (
                      <p className="break-words text-xs text-gray-500">
                        Text: {item.designText}
                      </p>
                    )}

                    <p className="text-xs text-gray-500">
                      Qty: {item.quantity || 1}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-black sm:text-sm">
                    ₹{(
                      Number(item.price || 0) *
                      Number(item.quantity || 1)
                    ).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="flex flex-col gap-3 border-t border-pink-200 pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Products subtotal</span>
                <span className="shrink-0">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Printing charges</span>
                <span className="shrink-0">₹{printingCharges.toFixed(2)}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Shipping</span>
                <span className="shrink-0">₹{shipping.toFixed(2)}</span>
              </div>

              <div className="flex justify-between gap-3 border-t border-pink-200 pt-4 text-base font-bold text-black sm:text-lg">
                <span>Total Due</span>
                <span className="shrink-0">₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p role="alert" className="mt-4 break-words text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Pay Now */}
            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-full bg-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
            >
              {loading
                ? "Processing..."
                : `Pay Now · ₹${total.toFixed(2)}`}
            </button>

            <p className="mt-3 text-center text-xs text-gray-500">
              Secure checkout · Powered by Razorpay
            </p>
          </aside>
        </form>
      )}
    </main>
  );
}

export default Checkout;
