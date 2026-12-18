
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import CategorySection from "./components/CategorySection";
import FeaturedProducts from "./components/FeaturedProducts";
// import InspirationGallery from "./components/InspirationGallery";
import WhyChooseUs from "./components/WhyChooseUs";
import Footer from "./components/Footer";

import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Shop from "./pages/Shop";
import Customize from "./pages/Customize";
import OrderSuccess from "./pages/OrderSuccess";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Wishlist from "./pages/Wishlist";
import HowItWorks from "./components/HowItWorks";
import MyDesigns from "./pages/MyDesigns";

// Home Page
function Home() {
  return (
    <>
      <Hero />
      <CategorySection />
      <HowItWorks />
      <FeaturedProducts />
      {/* <InspirationGallery /> */}
      <WhyChooseUs />
    </>
  );
}

// Protected Route
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" replace />;
}

// Admin Protected Route
function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Main Layout
function AppLayout() {
  const location = useLocation();

  const isCustomizePage = location.pathname === "/customize";

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isCustomizePage && !isAuthPage && !isAdminPage && <Navbar />}

      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Products */}
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />

        {/* Cart */}
        <Route path="/cart" element={<Cart />} />

        {/* Checkout */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        {/* Customer Orders */}
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        {/* Customization */}
        <Route path="/customize" element={<Customize />} />

        {/* Order Success */}
        <Route path="/order-success" element={<OrderSuccess />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/my-designs" element={<MyDesigns />} />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

     {/* Wishlist */}
<Route path="/wishlist" element={<Wishlist />} />

{/* Invalid Routes */}
<Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isCustomizePage && !isAuthPage && !isAdminPage && <Footer />}
    </>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
