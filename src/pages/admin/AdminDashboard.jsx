
import { useEffect, useState } from "react";

const API_URL = "https://makeitmine-backend.onrender.com/api/admin";
const PRODUCTS_API = "https://makeitmine-backend.onrender.com/api/products";

const menuItems = [
  { id: "overview", label: "Orders", icon: "receipt_long" },
  { id: "products", label: "Products & Mockups", icon: "inventory_2" },
  { id: "categories", label: "Categories", icon: "category" },
  { id: "designs", label: "My Designs", icon: "palette" },
  { id: "pricing", label: "Printing Pricing", icon: "payments" },
];

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const [pricing, setPricing] = useState({
    mediumPrint: 6,
    largePrint: 9,
    extraZone: 4.5,
  });

  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingSaving, setPricingSaving] = useState(false);
  const [pricingError, setPricingError] = useState("");
  const [pricingMessage, setPricingMessage] = useState("");

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [categoryMessage, setCategoryMessage] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categoryImage, setCategoryImage] = useState(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [savingCategory, setSavingCategory] = useState(false);

  const [designs, setDesigns] = useState([]);
  const [designTitle, setDesignTitle] = useState("");
  const [designDescription, setDesignDescription] = useState("");
  const [designImage, setDesignImage] = useState(null);
  const [designPreview, setDesignPreview] = useState("");
  const [designLoading, setDesignLoading] = useState(false);
  const [designSaving, setDesignSaving] = useState(false);
  const [designError, setDesignError] = useState("");
  const [designMessage, setDesignMessage] = useState("");

  const [products, setProducts] = useState([]);
  const [productLoading, setProductLoading] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productError, setProductError] = useState("");
  const [productMessage, setProductMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);

  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productImages, setProductImages] = useState([]);
  const [productImagePreviews, setProductImagePreviews] = useState([]);
  const [existingProductImages, setExistingProductImages] = useState([]);
  const [productActive, setProductActive] = useState(true);

  const getToken = () => localStorage.getItem("token");

  

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${getToken()}`,
        };

        const [statsResponse, ordersResponse] = await Promise.all([
          fetch(`${API_URL}/stats`, { headers }),
          fetch(`${API_URL}/orders`, { headers }),
        ]);

        if (!statsResponse.ok || !ordersResponse.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        const statsData = await statsResponse.json();
        const ordersData = await ordersResponse.json();

        setStats(statsData);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Printing pricing
  const fetchPricing = async () => {
    try {
      setPricingLoading(true);
      setPricingError("");

      const response = await fetch(`${API_URL}/pricing`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load pricing.");
      }

      setPricing({
        mediumPrint: data.mediumPrint,
        largePrint: data.largePrint,
        extraZone: data.extraZone,
      });
    } catch (err) {
      setPricingError(err.message);
    } finally {
      setPricingLoading(false);
    }
  };

  const handlePricingSubmit = async (e) => {
    e.preventDefault();

    try {
      setPricingSaving(true);
      setPricingError("");
      setPricingMessage("");

      const response = await fetch(`${API_URL}/pricing`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          mediumPrint: Number(pricing.mediumPrint),
          largePrint: Number(pricing.largePrint),
          extraZone: Number(pricing.extraZone),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update pricing.");
      }

      setPricing(data.pricing);
      setPricingMessage(data.message || "Pricing updated successfully.");
    } catch (err) {
      setPricingError(err.message);
    } finally {
      setPricingSaving(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setCategoryLoading(true);
      setCategoryError("");

      const response = await fetch(`${API_URL}/categories`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load categories.");
      }

      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setCategoryError(err.message);
    } finally {
      setCategoryLoading(false);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      setProductLoading(true);
      setProductError("");

      const response = await fetch(PRODUCTS_API, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      setProductError(err.message);
    } finally {
      setProductLoading(false);
    }
  };

  // Fetch My Designs
  const fetchDesigns = async () => {
    try {
      setDesignLoading(true);
      setDesignError("");

      const response = await fetch(`${API_URL}/designs`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load designs.");
      }

      setDesigns(Array.isArray(data) ? data : []);
    } catch (err) {
      setDesignError(err.message);
    } finally {
      setDesignLoading(false);
    }
  };

  // Load data when tabs are opened
  useEffect(() => {
    if (activeTab === "pricing") fetchPricing();
    if (activeTab === "categories") fetchCategories();

    if (activeTab === "products") {
      fetchProducts();
      fetchCategories();
    }

    if (activeTab === "designs") fetchDesigns();
  }, [activeTab]);

  // Reset category form
  const resetCategoryForm = () => {
    setCategoryName("");
    setCategoryDescription("");
    setCategoryImage(null);
    setCategoryImagePreview("");
    setEditingCategory(null);
    setCategoryError("");
    setCategoryMessage("");
  };

  // Add or update category
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      setCategoryError("Please enter a category name.");
      return;
    }

    try {
      setSavingCategory(true);
      setCategoryError("");
      setCategoryMessage("");

      let imageUrl = editingCategory?.image || "";

      if (categoryImage) {
        const formData = new FormData();
        formData.append("image", categoryImage);

        const uploadResponse = await fetch(
          `${API_URL}/categories/upload-image`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${getToken()}` },
            body: formData,
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadData.message || "Category image upload failed.");
        }

        imageUrl = uploadData.imageUrl;
      }

      const isEditing = Boolean(editingCategory);

      const response = await fetch(
        isEditing
          ? `${API_URL}/categories/${editingCategory._id}`
          : `${API_URL}/categories`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            name: categoryName.trim(),
            description: categoryDescription.trim(),
            image: imageUrl,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save category.");
      }

      setCategoryMessage(
        isEditing
          ? "Category updated successfully."
          : "Category added successfully."
      );

      resetCategoryForm();
      await fetchCategories();
    } catch (err) {
      setCategoryError(err.message);
    } finally {
      setSavingCategory(false);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name || "");
    setCategoryDescription(category.description || "");
    setCategoryImage(null);
    setCategoryImagePreview(category.image || "");
    setCategoryError("");
    setCategoryMessage("");
  };

  const handleDeleteCategory = async (categoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setCategoryError("");
      setCategoryMessage("");

      const response = await fetch(`${API_URL}/categories/${categoryId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete category.");
      }

      setCategoryMessage("Category deleted successfully.");

      if (editingCategory?._id === categoryId) resetCategoryForm();

      await fetchCategories();
    } catch (err) {
      setCategoryError(err.message);
    }
  };

  // Reset product form
  const resetProductForm = () => {
    productImagePreviews.forEach((url) => URL.revokeObjectURL(url));

    setProductName("");
    setProductDescription("");
    setProductPrice("");
    setProductCategory("");
    setProductImages([]);
    setProductImagePreviews([]);
    setExistingProductImages([]);
    setProductActive(true);
    setEditingProduct(null);
    setProductError("");
    setProductMessage("");
    setShowProductForm(false);
  };

  // Edit product
  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductName(product.name || "");
    setProductDescription(product.description || "");
    setProductPrice(product.price ?? "");
    setProductCategory(product.category || "");

    const savedImages =
      product.images?.length > 0
        ? product.images
        : product.image
          ? [product.image]
          : [];

    setExistingProductImages(savedImages);
    setProductImages([]);
    setProductImagePreviews([]);
    setProductActive(product.active ?? true);
    setProductError("");
    setProductMessage("");
    setShowProductForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Add or update product
  const handleProductSubmit = async (e) => {
    e.preventDefault();

    if (
      !productName.trim() ||
      !productDescription.trim() ||
      productPrice === "" ||
      !productCategory.trim()
    ) {
      setProductError("Please fill all required fields.");
      return;
    }

    if (!Number.isFinite(Number(productPrice)) || Number(productPrice) < 1) {
      setProductError("Please enter a valid product price.");
      return;
    }

    if (existingProductImages.length + productImages.length > 10) {
      setProductError("You can add a maximum of 10 photos per product.");
      return;
    }

    if (existingProductImages.length + productImages.length === 0) {
      setProductError("Please select at least one product image.");
      return;
    }

    try {
      setSavingProduct(true);
      setProductError("");
      setProductMessage("");

      let uploadedImageUrls = [];

      if (productImages.length > 0) {
        const formData = new FormData();
        productImages.forEach((file) => formData.append("images", file));

        const uploadResponse = await fetch(`${PRODUCTS_API}/upload-images`, {
          method: "POST",
          headers: { Authorization: `Bearer ${getToken()}` },
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadData.message || "Image upload failed.");
        }

        uploadedImageUrls = uploadData.imageUrls || [];
      }

      const allImages = [...existingProductImages, ...uploadedImageUrls];

      const productDetails = {
        name: productName.trim(),
        description: productDescription.trim(),
        price: Number(productPrice),
        category: productCategory.trim(),
        image: allImages[0] || "",
        images: allImages,
        active: productActive,
      };

      const isEditing = Boolean(editingProduct);

      const response = await fetch(
        isEditing ? `${PRODUCTS_API}/${editingProduct._id}` : PRODUCTS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(productDetails),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      setProductMessage(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetProductForm();
      await fetchProducts();
    } catch (err) {
      setProductError(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setProductError("");

      const response = await fetch(`${PRODUCTS_API}/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setProductMessage("Product deleted successfully.");
      await fetchProducts();
    } catch (err) {
      setProductError(err.message);
    }
  };

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId);

      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update order status.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?._id === orderId
          ? { ...previousOrder, orderStatus: newStatus }
          : previousOrder
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-[#FFF1D6] text-[#946200]",
      processing: "bg-[#F3E8FF] text-[#7136A5]",
      shipped: "bg-[#E6F0FF] text-[#2459A6]",
      delivered: "bg-[#E3F5EA] text-[#247044]",
      cancelled: "bg-[#FCE8E8] text-[#B42318]",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "pending"
  ).length;

  const statCards = [
    {
      title: "Total Revenue",
      value: `$${Number(stats?.totalRevenue || 0).toLocaleString("en-US")}`,
      note: "From paid orders",
      color: "text-green-700",
    },
    {
      title: "Total Print Orders",
      value: stats?.totalOrders ?? 0,
      note: `${pendingOrders} awaiting processing`,
      color: "text-[#A65E75]",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      note: "Registered customers",
      color: "text-gray-500",
    },
  ];

  // Upload a new My Design
  const handleDesignSubmit = async (e) => {
    e.preventDefault();

    if (!designTitle.trim() || !designImage) {
      setDesignError("Please enter a title and select an image.");
      return;
    }

    try {
      setDesignSaving(true);
      setDesignError("");
      setDesignMessage("");

      const formData = new FormData();
      formData.append("image", designImage);

      const uploadResponse = await fetch(`${API_URL}/designs/upload-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadData.message || "Image upload failed.");
      }

      const response = await fetch(`${API_URL}/designs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          title: designTitle.trim(),
          description: designDescription.trim(),
          image: uploadData.imageUrl,
          publicId: uploadData.publicId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save design.");
      }

      setDesignTitle("");
      setDesignDescription("");
      setDesignImage(null);
      setDesignPreview("");
      setDesignMessage("Design uploaded successfully!");

      await fetchDesigns();
    } catch (err) {
      setDesignError(err.message);
    } finally {
      setDesignSaving(false);
    }
  };

  // Delete My Design
  const handleDeleteDesign = async (id) => {
    if (!window.confirm("Are you sure you want to delete this design?")) {
      return;
    }

    try {
      setDesignError("");

      const response = await fetch(`${API_URL}/designs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete design.");
      }

      setDesignMessage("Design deleted successfully!");
      await fetchDesigns();
    } catch (err) {
      setDesignError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF7F5] text-[#292326]">
      {/* Fixed Sidebar - desktop */}
      <aside className="relative z-30 flex w-full flex-col justify-between gap-8 border-b border-[#F0DAD6] bg-white p-5 lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div>
          <div className="mb-8 flex items-center gap-3 px-2 lg:mb-12">
            {/* <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#292326] font-semibold text-white">
              M
            </span> */}

          <div className="text-2xl font-extrabold tracking-tight">
  <span className="text-[#171923]">MakeIt</span>
  <span className="text-[#E83E9B]">Mine</span>
</div>
          </div>

          <nav className="flex flex-row flex-wrap gap-2 lg:flex-col">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-[#FCE9E6] font-semibold text-[#9E596B] shadow-sm"
                    : "text-[#766B70] hover:bg-[#FFF4F2] hover:text-[#9E596B]"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          <a
            href="/"
            className="flex items-center justify-center gap-2 rounded-full border border-[#EBD8D5] bg-[#FFF9F8] px-4 py-3 text-sm text-[#5F5055] transition hover:bg-[#FCE9E6]"
          >
            <span className="material-symbols-outlined text-lg">storefront</span>
            View Storefront
          </a>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="flex w-full items-center gap-3 rounded-xl px-5 py-3 text-sm text-[#B54D5C] transition hover:bg-[#FFF0EF]"
          >
            <span className="material-symbols-outlined">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Workspace - offset for fixed sidebar */}
      <main className="min-w-0 p-5 lg:ml-64 lg:p-8">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#B17A87]">
              MakeItMine / Admin
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-[#292326] md:text-3xl">
              {activeTab === "overview" && "Orders"}
              {activeTab === "products" && "Products & Mockups"}
              {activeTab === "categories" && "Manage Categories"}
              {activeTab === "designs" && "My Designs"}
              {activeTab === "pricing" && "Printing Pricing"}
            </h1>

            <p className="mt-2 text-sm text-[#92838A]">
              {activeTab === "overview"
                ? "View customer orders, customized product previews, and manage fulfillment."
                : activeTab === "categories"
                  ? "Create and manage your store product categories."
                  : activeTab === "products"
                    ? "Add and manage your store products."
                    : activeTab === "designs"
                      ? "Upload and manage your store design templates."
                      : "Manage your printing and customization prices."}
            </p>
          </div>

          {activeTab === "products" && (
            <button
              onClick={() => {
                resetProductForm();
                setShowProductForm(true);
              }}
              className="flex items-center gap-2 rounded-full bg-[#292326] px-5 py-3 text-sm text-white transition hover:bg-[#A65E75]"
            >
              <span className="material-symbols-outlined">add</span>
              Add Product
            </button>
          )}
        </header>

        {/* Orders */}
        {activeTab === "overview" && (
          <>
            {loading ? (
              <p className="text-[#92838A]">Loading orders...</p>
            ) : error ? (
              <p className="rounded-xl bg-red-50 p-4 text-red-600">{error}</p>
            ) : (
              <>
                <section className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {statCards.map((stat) => (
                    <article
                      key={stat.title}
                      className="flex flex-col gap-3 rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm"
                    >
                      <p className="text-sm text-[#92838A]">{stat.title}</p>
                      <h2 className="text-3xl font-semibold tracking-tight text-[#292326]">
                        {stat.value}
                      </h2>
                      <p className={`text-xs ${stat.color}`}>{stat.note}</p>
                    </article>
                  ))}
                </section>

                <section className="overflow-hidden rounded-2xl border border-[#F0E1DE] bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#F2E7E4] p-5">
                    <h2 className="font-semibold text-[#292326]">Customer Orders</h2>
                    <span className="text-xs text-[#92838A]">
                      {orders.length} Orders
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-[#FFF3F0] text-xs text-[#907C83]">
                        <tr>
                          <th className="p-4">Order</th>
                          <th className="p-4">Product</th>
                          <th className="p-4">Specification</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Total</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[#F5EBE9] text-sm">
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="p-8 text-center text-[#92838A]">
                              No orders found yet.
                            </td>
                          </tr>
                        ) : (
                          orders.map((order) => (
                            <tr
                              key={order._id}
                              onClick={() => setSelectedOrder(order)}
                              className="cursor-pointer transition hover:bg-[#FFF8F6]"
                            >
                              <td className="p-4 font-mono text-xs">
                                #{order._id.slice(-6).toUpperCase()}
                              </td>

                              <td className="p-4">
                                {order.items?.map((item, index) => (
                                  <div key={index}>
                                    {item.product?.name || "Product unavailable"}
                                    <span className="text-[#92838A]">
                                      {" "}× {item.quantity}
                                    </span>
                                  </div>
                                ))}
                              </td>

                              <td className="p-4 text-[#92838A]">
                                {order.items?.some((item) => item.variant)
                                  ? "Custom variant"
                                  : "Standard"}
                              </td>

                              <td className="p-4">
                                <select
                                  value={order.orderStatus || "pending"}
                                  disabled={updatingOrder === order._id}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    updateOrderStatus(order._id, e.target.value)
                                  }
                                  className={`cursor-pointer rounded-full border-0 px-3 py-2 text-xs outline-none disabled:opacity-50 ${getStatusStyle(
                                    order.orderStatus
                                  )}`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="processing">In Production</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>

                              <td className="p-4 font-semibold">
                                ${Number(order.totalAmount || 0).toFixed(2)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* Products */}
        {activeTab === "products" && (
          <section className="space-y-6">
            {productMessage && (
              <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
                {productMessage}
              </p>
            )}

            {productError && (
              <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {productError}
              </p>
            )}

            {showProductForm && (
              <article className="mb-8 rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-xl font-semibold text-[#292326]">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>

                <form onSubmit={handleProductSubmit} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#5F5055]">
                      Product Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="Enter product name"
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none transition focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#5F5055]">
                      Description
                    </label>
                    <textarea
                      value={productDescription}
                      onChange={(e) => setProductDescription(e.target.value)}
                      placeholder="Enter product description"
                      rows="3"
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none transition focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-[#5F5055]">
                        Price
                      </label>
                      <input
                        type="number"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        placeholder="Enter price"
                        min="0"
                        step="0.01"
                        className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none transition focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-[#5F5055]">
                        Category
                      </label>
                      <select
                        value={productCategory}
                        onChange={(e) => setProductCategory(e.target.value)}
                        className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none transition focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                        required
                      >
                        <option value="">Select category</option>
                        {categories.map((category) => (
                          <option key={category._id} value={category.name}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Product Images
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const selectedFiles = Array.from(e.target.files || []);
                        if (!selectedFiles.length) return;

                        const validFiles = selectedFiles.filter((file) => {
                          if (!file.type.startsWith("image/")) {
                            setProductError("Please select valid image files.");
                            return false;
                          }

                          if (file.size > 5 * 1024 * 1024) {
                            setProductError(`${file.name} is larger than 5 MB.`);
                            return false;
                          }

                          return true;
                        });

                        const totalImages =
                          existingProductImages.length + productImages.length;

                        if (totalImages + validFiles.length > 10) {
                          setProductError("You can upload a maximum of 10 images.");
                          e.target.value = "";
                          return;
                        }

                        if (validFiles.length > 0) {
                          setProductError("");
                          setProductImages((prev) => [...prev, ...validFiles]);
                          setProductImagePreviews((prev) => [
                            ...prev,
                            ...validFiles.map((file) => URL.createObjectURL(file)),
                          ]);
                        }

                        e.target.value = "";
                      }}
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 text-sm"
                    />

                    {existingProductImages.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-xs text-[#92838A]">
                          Current product images:
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {existingProductImages.map((image, index) => (
                            <div key={`${image}-${index}`} className="relative">
                              <img
                                src={image}
                                alt={`Product ${index + 1}`}
                                className="h-28 w-28 rounded-xl border object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setExistingProductImages((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  )
                                }
                                className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-600 text-sm text-white"
                                aria-label="Remove image"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {productImagePreviews.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-xs text-[#92838A]">
                          New image previews:
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {productImagePreviews.map((preview, index) => (
                            <div key={`${preview}-${index}`} className="relative">
                              <img
                                src={preview}
                                alt={`New product image ${index + 1}`}
                                className="h-28 w-28 rounded-xl border object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  URL.revokeObjectURL(productImagePreviews[index]);
                                  setProductImages((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  );
                                  setProductImagePreviews((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  );
                                }}
                                className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-600 text-sm text-white"
                                aria-label="Remove image"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="mt-3 text-xs text-[#92838A]">
                      Select multiple images for your product. You can upload up to
                      10 images, with a maximum size of 5 MB each.
                    </p>
                  </div>

                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={productActive}
                      onChange={(e) => setProductActive(e.target.checked)}
                      className="h-4 w-4 accent-[#B87989]"
                    />
                    Active product
                  </label>

                  {productError && (
                    <p className="text-sm text-red-600">{productError}</p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="rounded-full bg-[#292326] px-6 py-3 text-sm text-white transition hover:bg-[#A65E75] disabled:opacity-50"
                    >
                      {savingProduct
                        ? "Uploading & Saving..."
                        : editingProduct
                          ? "Update Product"
                          : "Save Product"}
                    </button>

                    <button
                      type="button"
                      onClick={resetProductForm}
                      disabled={savingProduct}
                      className="rounded-full border border-[#EBD8D5] px-6 py-3 text-sm transition hover:bg-[#FFF3F0]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </article>
            )}

            <article className="overflow-hidden rounded-2xl border border-[#F0E1DE] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F2E7E4] p-6">
                <div>
                  <h2 className="text-lg font-semibold">All Products</h2>
                  <p className="mt-1 text-sm text-[#92838A]">
                    {products.length} products available
                  </p>
                </div>

                <button
                  onClick={fetchProducts}
                  className="rounded-full border border-[#EBD8D5] px-4 py-2 text-sm transition hover:bg-[#FFF3F0]"
                >
                  Refresh
                </button>
              </div>

              {productLoading ? (
                <p className="p-8 text-center text-[#92838A]">Loading products...</p>
              ) : products.length === 0 ? (
                <p className="p-8 text-center text-[#92838A]">
                  No products found. Click Add Product to create one.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <article
                      key={product._id}
                      className="overflow-hidden rounded-2xl border border-[#F0E1DE]"
                    >
                      {product.images?.[0] || product.image ? (
                        <img
                          src={product.images?.[0] || product.image}
                          alt={product.name}
                          className="h-48 w-full bg-[#FFF7F5] object-cover"
                        />
                      ) : (
                        <div className="flex h-48 w-full items-center justify-center bg-[#FFF3F0] text-[#BBA8AD]">
                          No image
                        </div>
                      )}

                      <div className="space-y-2 p-4">
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="line-clamp-2 text-sm text-[#92838A]">
                          {product.description}
                        </p>

                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <span className="text-xs text-[#92838A]">
                            {product.category}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              product.active
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {product.active ? "Active" : "Inactive"}
                          </span>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="text-sm text-[#A65E75] hover:text-[#824457]"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="text-sm text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}

        {/* Categories */}
        {activeTab === "categories" && (
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <article className="h-fit rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>

              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Enter category name"
                    className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 text-sm outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="Enter category description"
                    rows="3"
                    className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 text-sm outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;

                      if (!file) {
                        setCategoryImage(null);
                        setCategoryImagePreview(editingCategory?.image || "");
                        return;
                      }

                      if (!file.type.startsWith("image/")) {
                        setCategoryError("Please select a valid image.");
                        e.target.value = "";
                        return;
                      }

                      if (file.size > 5 * 1024 * 1024) {
                        setCategoryError("Image must be smaller than 5 MB.");
                        e.target.value = "";
                        return;
                      }

                      setCategoryError("");
                      setCategoryImage(file);
                      setCategoryImagePreview(URL.createObjectURL(file));
                    }}
                    className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 text-sm"
                  />

                  {categoryImagePreview && (
                    <img
                      src={categoryImagePreview}
                      alt="Category preview"
                      className="mt-3 h-32 w-32 rounded-xl border object-cover"
                    />
                  )}

                  <p className="mt-2 text-xs text-[#92838A]">
                    Maximum image size: 5 MB.
                  </p>
                </div>

                {categoryError && (
                  <p className="text-sm text-red-600">{categoryError}</p>
                )}

                {categoryMessage && (
                  <p className="text-sm text-green-700">{categoryMessage}</p>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="flex-1 rounded-full bg-[#292326] py-3 text-sm text-white transition hover:bg-[#A65E75] disabled:opacity-50"
                  >
                    {savingCategory
                      ? "Uploading & Saving..."
                      : editingCategory
                        ? "Update Category"
                        : "Add Category"}
                  </button>

                  {editingCategory && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      disabled={savingCategory}
                      className="rounded-full border border-[#EBD8D5] px-4 py-3 text-sm hover:bg-[#FFF3F0]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#F0E1DE] bg-white shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between border-b border-[#F2E7E4] p-6">
                <div>
                  <h2 className="text-lg font-semibold">All Categories</h2>
                  <p className="mt-1 text-sm text-[#92838A]">
                    {categories.length} categories available
                  </p>
                </div>

                <button
                  onClick={fetchCategories}
                  className="rounded-full border border-[#EBD8D5] px-4 py-2 text-sm hover:bg-[#FFF3F0]"
                >
                  Refresh
                </button>
              </div>

              {categoryLoading ? (
                <p className="p-8 text-center text-[#92838A]">Loading categories...</p>
              ) : categoryError ? (
                <p className="p-8 text-center text-red-600">{categoryError}</p>
              ) : categories.length === 0 ? (
                <p className="p-8 text-center text-[#92838A]">
                  No categories added yet. Use the form to add your first category.
                </p>
              ) : (
                <div className="divide-y divide-[#F5EBE9]">
                  {categories.map((category) => (
                    <div
                      key={category._id}
                      className="flex flex-wrap items-center justify-between gap-4 p-5"
                    >
                      <div className="flex items-center gap-4">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FFF3F0]">
                            <span className="material-symbols-outlined text-[#A65E75]">
                              category
                            </span>
                          </div>
                        )}

                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                          <p className="mt-1 text-sm text-[#92838A]">
                            {category.description || "No description"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditCategory(category)}
                          className="rounded-full border border-[#EBD8D5] px-4 py-2 text-sm hover:bg-[#FFF3F0]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category._id)}
                          className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}

        {/* My Designs */}
        {activeTab === "designs" && (
          <section className="space-y-6">
            <article className="rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-semibold">Upload a New Design</h2>

              <form onSubmit={handleDesignSubmit} className="space-y-4">
                <input
                  type="text"
                  value={designTitle}
                  onChange={(e) => setDesignTitle(e.target.value)}
                  placeholder="Design title"
                  className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                  required
                />

                <textarea
                  value={designDescription}
                  onChange={(e) => setDesignDescription(e.target.value)}
                  placeholder="Design description (optional)"
                  rows="3"
                  className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    if (!file.type.startsWith("image/")) {
                      setDesignError("Please select a valid image.");
                      return;
                    }

                    if (file.size > 5 * 1024 * 1024) {
                      setDesignError("Image must be smaller than 5 MB.");
                      return;
                    }

                    setDesignError("");
                    setDesignImage(file);
                    setDesignPreview(URL.createObjectURL(file));
                  }}
                  className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3"
                />

                {designPreview && (
                  <img
                    src={designPreview}
                    alt="Design preview"
                    className="h-40 w-40 rounded-xl object-cover"
                  />
                )}

                {designError && (
                  <p className="text-sm text-red-600">{designError}</p>
                )}

                {designMessage && (
                  <p className="text-sm text-green-700">{designMessage}</p>
                )}

                <button
                  type="submit"
                  disabled={designSaving}
                  className="rounded-full bg-[#292326] px-6 py-3 text-white transition hover:bg-[#A65E75] disabled:opacity-50"
                >
                  {designSaving ? "Uploading..." : "Upload Design"}
                </button>
              </form>
            </article>

            <article className="rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold">
                Uploaded Designs ({designs.length})
              </h2>

              {designLoading ? (
                <p className="text-[#92838A]">Loading designs...</p>
              ) : designs.length === 0 ? (
                <p className="text-[#92838A]">No designs uploaded yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {designs.map((design) => (
                    <div
                      key={design._id}
                      className="overflow-hidden rounded-xl border border-[#F0E1DE]"
                    >
                      <img
                        src={design.image}
                        alt={design.title}
                        className="h-52 w-full object-cover"
                      />

                      <div className="p-4">
                        <h3 className="font-semibold">{design.title}</h3>
                        <p className="mt-1 text-sm text-[#92838A]">
                          {design.description}
                        </p>

                        <button
                          onClick={() => handleDeleteDesign(design._id)}
                          className="mt-4 text-sm text-red-600 hover:text-red-800"
                        >
                          Delete Design
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}

        {/* Printing Pricing */}
        {activeTab === "pricing" && (
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <form
              onSubmit={handlePricingSubmit}
              className="rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm"
            >
              <h2 className="mb-6 text-lg font-semibold">
                Printing & Customization Pricing
              </h2>

              {pricingLoading ? (
                <p className="text-sm text-[#92838A]">Loading prices...</p>
              ) : (
                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Front / Back DTG Print (Medium) ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={pricing.mediumPrint}
                      onChange={(e) =>
                        setPricing({ ...pricing, mediumPrint: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Large Full-Chest / Back Print ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={pricing.largePrint}
                      onChange={(e) =>
                        setPricing({ ...pricing, largePrint: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Additional Sleeve / Collar Zone ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={pricing.extraZone}
                      onChange={(e) =>
                        setPricing({ ...pricing, extraZone: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#EBD8D5] px-4 py-3 outline-none focus:border-[#D9A5A6] focus:ring-2 focus:ring-[#FCE9E6]"
                      required
                    />
                  </div>

                  {pricingError && (
                    <p className="text-sm text-red-600">{pricingError}</p>
                  )}

                  {pricingMessage && (
                    <p className="text-sm text-green-600">{pricingMessage}</p>
                  )}

                  <button
                    type="submit"
                    disabled={pricingSaving || pricingLoading}
                    className="w-full rounded-xl bg-[#292326] py-3 font-medium text-white transition hover:bg-[#A65E75] disabled:opacity-50"
                  >
                    {pricingSaving ? "Saving..." : "Save Pricing"}
                  </button>
                </div>
              )}
            </form>

            <article className="rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold">Current Prices</h2>

              <div className="space-y-5 text-sm">
                <div className="flex justify-between border-b border-[#F2E7E4] pb-4">
                  <span>Medium Print</span>
                  <strong>${Number(pricing.mediumPrint).toFixed(2)}</strong>
                </div>

                <div className="flex justify-between border-b border-[#F2E7E4] pb-4">
                  <span>Large Print</span>
                  <strong>${Number(pricing.largePrint).toFixed(2)}</strong>
                </div>

                <div className="flex justify-between">
                  <span>Additional Print Zone</span>
                  <strong>${Number(pricing.extraZone).toFixed(2)}</strong>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* Order Details Popup */}
        {selectedOrder && (
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#292326]/60 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#F0E1DE] bg-white p-6 shadow-xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Order Details</h2>
                  <p className="text-sm text-[#92838A]">
                    Order #{selectedOrder._id.slice(-6).toUpperCase()}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-2xl text-[#92838A] transition hover:text-[#292326]"
                >
                  ×
                </button>
              </div>

              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-[#92838A]">Customer</p>
                  <p className="font-medium">
                    {selectedOrder.user?.name || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#92838A]">Email</p>
                  <p className="font-medium">
                    {selectedOrder.user?.email || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#92838A]">Order Date</p>
                  <p className="font-medium">
                    {selectedOrder.createdAt
                      ? new Date(selectedOrder.createdAt).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#92838A]">Payment Status</p>
                  <p className="font-medium capitalize">
                    {selectedOrder.paymentStatus || "Pending"}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <label className="mb-2 block text-sm text-[#92838A]">
                  Order Status
                </label>

                <select
                  value={selectedOrder.orderStatus || "pending"}
                  disabled={updatingOrder === selectedOrder._id}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder._id, e.target.value)
                  }
                  className={`rounded-full border-0 px-4 py-2 text-sm outline-none ${getStatusStyle(
                    selectedOrder.orderStatus
                  )}`}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">In Production</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="mb-6">
                <h3 className="mb-3 font-semibold">Ordered Products</h3>

                <div className="space-y-5">
                  {selectedOrder.items?.map((item, index) => {
                    const details = item.designDetails || {};

                    const previewImage =
                      item.previewImage ||
                      item.product?.image ||
                      item.product?.images?.[0] ||
                      "";

                    const originalPhoto = item.uploadedPhoto || "";

                    return (
                      <article
                        key={index}
                        className="space-y-4 rounded-xl border border-[#F0E1DE] p-4"
                      >
                        <div>
                          <p className="mb-2 text-sm font-semibold">
                            Customized Product Preview
                          </p>

                          {previewImage ? (
                            <img
                              src={previewImage}
                              alt="Customized product preview"
                              className="max-h-96 w-full rounded-xl border bg-[#FFF8F6] object-contain"
                            />
                          ) : (
                            <div className="flex h-48 w-full items-center justify-center rounded-xl bg-[#FFF3F0] text-sm text-[#BBA8AD]">
                              No preview image available
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-lg font-semibold">
                              {item.product?.name || "Product unavailable"}
                            </p>

                            <p className="mt-1 text-sm text-[#92838A]">
                              Quantity: {item.quantity}
                            </p>

                            <p className="text-sm text-[#92838A]">
                              Size: {details.size || item.variant?.size || "Standard"}
                              {" · "}
                              Colour: {details.productColor || item.variant?.color || "Standard"}
                            </p>
                          </div>

                          <p className="font-semibold">
                            ₹{Number(item.price || 0).toFixed(2)}
                          </p>
                        </div>

                        {originalPhoto && (
                          <div className="border-t border-[#F2E7E4] pt-4">
                            <p className="mb-2 text-sm font-semibold">
                              Original Artwork for Printing
                            </p>

                            <img
                              src={originalPhoto}
                              alt="Customer uploaded artwork"
                              className="h-36 w-36 rounded-lg border bg-[#FFF8F6] object-contain"
                            />
                          </div>
                        )}

                        {Object.keys(details).length > 0 && (
                          <div className="border-t border-[#F2E7E4] pt-4">
                            <p className="mb-3 text-sm font-semibold">
                              Customization Details
                            </p>

                            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                              {details.placement && (
                                <p>
                                  <span className="text-[#92838A]">Placement:</span>{" "}
                                  {details.placement}
                                </p>
                              )}

                              {details.printSize && (
                                <p>
                                  <span className="text-[#92838A]">Print Size:</span>{" "}
                                  {details.printSize}
                                </p>
                              )}

                              {details.designText && (
                                <p>
                                  <span className="text-[#92838A]">Text:</span>{" "}
                                  {details.designText}
                                </p>
                              )}

                              {details.textColor && (
                                <p>
                                  <span className="text-[#92838A]">Text Colour:</span>{" "}
                                  {details.textColor}
                                </p>
                              )}

                              {details.fontSize && (
                                <p>
                                  <span className="text-[#92838A]">Font Size:</span>{" "}
                                  {details.fontSize}
                                </p>
                              )}

                              {details.photoFilter && (
                                <p>
                                  <span className="text-[#92838A]">Photo Filter:</span>{" "}
                                  {details.photoFilter}
                                </p>
                              )}

                              {details.photoScale && (
                                <p>
                                  <span className="text-[#92838A]">Photo Scale:</span>{" "}
                                  {details.photoScale}
                                </p>
                              )}

                              {details.photoRotation !== undefined && (
                                <p>
                                  <span className="text-[#92838A]">Photo Rotation:</span>{" "}
                                  {details.photoRotation}°
                                </p>
                              )}

                              {details.textRotation !== undefined && (
                                <p>
                                  <span className="text-[#92838A]">Text Rotation:</span>{" "}
                                  {details.textRotation}°
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="mb-2 font-semibold">Shipping Address</h3>
                <p className="text-sm text-[#766B70]">
                  {typeof selectedOrder.shippingAddress === "string"
                    ? selectedOrder.shippingAddress
                    : selectedOrder.shippingAddress
                      ? Object.values(selectedOrder.shippingAddress)
                          .filter(Boolean)
                          .join(", ")
                      : "No address available"}
                </p>
              </div>

              <div className="flex justify-between border-t border-[#F2E7E4] pt-4">
                <span className="font-semibold">Total Amount</span>
                <span className="text-xl font-bold">
                  ₹{Number(selectedOrder.totalAmount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
