
import { Link } from "react-router-dom";

function Footer() {
  const linkStyle =
    "w-fit text-sm text-gray-500 transition-colors duration-200 hover:text-pink-500";

  return (
    <footer className="w-full border-t border-pink-100 bg-[#fff8fb]">

      {/* FOOTER CONTENT */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-5 gap-y-8 px-4 py-9 sm:gap-x-10 sm:gap-y-10 sm:px-6 sm:py-12 lg:grid-cols-4 lg:gap-8 lg:px-8 lg:py-14">

        {/* BRAND */}
        <div className="col-span-2 flex min-w-0 flex-col gap-3 sm:gap-4 lg:col-span-1">
          <Link to="/" className="w-fit text-2xl font-bold text-black">
            MakeIt<span className="text-pink-500">Mine.</span>
          </Link>

          <p className="max-w-xs text-sm leading-relaxed text-gray-500">
            Your Photos. Your Ideas. Your Creation.
            Turn your favourite memories into something special.
          </p>

          <p className="text-sm font-medium text-pink-500">
            Made with love, made by you.
          </p>
        </div>

        {/* SHOP */}
        <div className="flex min-w-0 flex-col items-start gap-3 sm:gap-4">
          <h3 className="font-bold text-black">Shop</h3>

          <Link to="/shop" className={linkStyle}>
            All Custom Products
          </Link>

          <Link to="/photo-printing" className={linkStyle}>
            Print Your Photos
          </Link>

          <Link to="/templates" className={linkStyle}>
            Design Templates
          </Link>
        </div>

        {/* STUDIO */}
        <div className="flex min-w-0 flex-col items-start gap-3 sm:gap-4">
          <h3 className="font-bold text-black">Studio</h3>

          <Link to="/customize" className={linkStyle}>
            Open Design Studio
          </Link>

          <Link to="/cart" className={linkStyle}>
            Shopping Cart
          </Link>

          <Link to="/checkout" className={linkStyle}>
            Checkout
          </Link>
        </div>

        {/* CONTACT */}
        <div className="col-span-2 flex min-w-0 flex-col gap-3 sm:gap-4 lg:col-span-1">
          <h3 className="font-bold text-black">Contact Us</h3>

          <p className="max-w-xs text-sm leading-relaxed text-gray-500">
            Have questions? We'd love to hear from you.
          </p>

          <a
            href="mailto:hello@makeitmine.studio"
            className="w-fit max-w-full break-all text-sm text-pink-600 transition-colors duration-200 hover:text-black"
          >
            hello@makeitmine.studio
          </a>
        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-pink-100">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">

          <p className="text-xs leading-relaxed text-gray-500">
            © {new Date().getFullYear()} MakeItMine. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Your creativity, our canvas.{" "}
            <span className="text-pink-500">♥</span>
          </p>

        </div>
      </div>

    </footer>
  );
}

export default Footer;
