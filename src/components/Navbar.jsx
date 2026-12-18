
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaHeart,
  FaShoppingCart,
  FaUser,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaArrowRight,
} from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const token = localStorage.getItem("token");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenus();
    navigate("/");
    window.location.reload();
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
    { name: "My Designs", path: "/my-designs" },
  ];

  const linkStyle = ({ isActive }) =>
    `relative whitespace-nowrap py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "text-pink-600"
        : "text-gray-600 hover:text-pink-500"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-pink-100 bg-white shadow-sm">
      <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">

        <div className="flex min-h-16 items-center justify-between gap-2 sm:min-h-[76px] sm:gap-4">

          {/* LOGO */}
          <Link to="/" onClick={closeMenus} className="shrink-0">
            <span className="text-lg font-bold tracking-tight text-gray-900 sm:text-2xl">
              MakeIt<span className="text-pink-500">Mine</span>
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-5 lg:flex xl:gap-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={linkStyle}
              >
                {({ isActive }) => (
                  <>
                    {link.name}
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-pink-500" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT SIDE ACTIONS */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-5">

            <button
              type="button"
              onClick={() => {
                closeMenus();
                navigate("/shop");
              }}
              title="Search products"
              aria-label="Search products"
              className="flex h-10 w-9 items-center justify-center text-gray-700 transition hover:text-pink-500 sm:w-10"
            >
              <FaSearch size={16} />
            </button>

            <Link
              to="/wishlist"
              onClick={closeMenus}
              title="Wishlist"
              aria-label="Wishlist"
              className="flex h-10 w-9 items-center justify-center text-gray-700 transition hover:text-pink-500 sm:w-10"
            >
              <FaHeart size={17} />
            </Link>

            <Link
              to="/cart"
              onClick={closeMenus}
              title="Shopping cart"
              aria-label="Shopping cart"
              className="flex h-10 w-9 items-center justify-center text-gray-700 transition hover:text-pink-500 sm:w-10"
            >
              <FaShoppingCart size={18} />
            </Link>

            {/* DESKTOP ACCOUNT */}
            <div className="relative hidden lg:block">
              {token ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAccountOpen(!accountOpen)}
                    aria-expanded={accountOpen}
                    className="flex max-w-[170px] items-center gap-2 text-sm font-medium text-gray-800 transition hover:text-pink-500"
                  >
                    <FaUser size={14} />
                    <span className="truncate">
                      Hi, {user?.name || "User"}
                    </span>
                    <FaChevronDown size={10} />
                  </button>

                  {accountOpen && (
                    <div className="absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-xl border border-pink-100 bg-white py-2 shadow-lg">
                      <Link
                        to="/my-orders"
                        onClick={closeMenus}
                        className="block px-4 py-3 text-sm text-gray-700 transition hover:bg-pink-50 hover:text-pink-600"
                      >
                        My Orders
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-4 py-3 text-left text-sm text-red-500 transition hover:bg-pink-50"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 rounded-full bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pink-500 xl:px-5"
                >
                  <FaUser size={12} />
                  Login
                </Link>
              )}
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(!menuOpen);
                setAccountOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition hover:bg-pink-50 lg:hidden"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div className="border-t border-pink-100 py-3 lg:hidden">

            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-pink-50 text-pink-600"
                        : "text-gray-700 hover:bg-gray-50"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            {/* MOBILE ACCOUNT */}
            <div className="mt-3 border-t border-pink-100 px-4 pt-4">
              {token ? (
                <>
                  <p className="mb-3 break-words text-sm font-medium text-gray-800">
                    Hi, {user?.name || "User"}
                  </p>

                  <Link
                    to="/my-orders"
                    onClick={closeMenus}
                    className="block py-3 text-sm text-gray-600 transition hover:text-pink-500"
                  >
                    My Orders
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="py-3 text-sm text-red-500"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to="/login"
                    onClick={closeMenus}
                    className="py-2 text-sm font-medium text-gray-800 hover:text-pink-500"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenus}
                    className="flex items-center gap-1 py-2 text-sm font-medium text-pink-500"
                  >
                    Create Account
                    <FaArrowRight size={11} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
