
import heroImage from "../assets/images/hero-products.png";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="mx-auto w-full max-w-7xl overflow-hidden px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-10 lg:px-8 lg:pb-16 lg:pt-14">
      <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-2 lg:gap-12">

        {/* LEFT CONTENT */}
        <div className="flex min-w-0 flex-col items-center gap-5 text-center sm:gap-6 lg:items-start lg:text-left">

          <span className="w-fit max-w-full rounded-full bg-pink-100 px-3 py-2 text-[11px] font-medium text-pink-700 sm:px-4 sm:text-sm">
            Your Photos. Your Ideas. Your Creation.
          </span>

          <h1 className="max-w-2xl text-[30px] font-bold leading-[1.2] tracking-tight text-gray-900 sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl">
            Turn Your Favourite Memories Into Something You Can Hold.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base lg:text-lg">
            Upload your photos, customize your favourite products,
            and bring your memories to life with beautiful
            personalized prints.
          </p>

          {/* BUTTON */}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              to="/shop"
              className="inline-flex w-full items-center justify-center rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition duration-300 hover:bg-pink-500 sm:w-auto sm:text-base"
            >
              Explore Products
            </Link>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="w-full min-w-0">
          <img
            src={heroImage}
            alt="Personalized products including customized gifts and photo prints"
            fetchPriority="high"
            className="aspect-[4/3] w-full rounded-xl object-cover object-center sm:rounded-2xl lg:aspect-auto lg:h-[380px] xl:h-[440px]"
          />
        </div>

      </div>
    </section>
  );
}

export default Hero;
