
import {
  FaPrint,
  FaPaintBrush,
  FaCheckCircle,
  FaLock,
  FaBoxOpen
} from "react-icons/fa";

function WhyChooseUs() {
  const features = [
    {
      icon: <FaPrint />,
      title: "High-quality printing",
      description:
        "Color-calibrated archival inks that stay vibrant wash after wash."
    },
    {
      icon: <FaPaintBrush />,
      title: "Easy customization",
      description:
        "Design your products your way with our easy-to-use customization studio."
    },
    {
      icon: <FaCheckCircle />,
      title: "Premium materials",
      description:
        "Carefully selected materials for quality, comfort and durability."
    },
    {
      icon: <FaLock />,
      title: "Secure checkout",
      description:
        "A safe and simple checkout experience for every order."
    },
    {
      icon: <FaBoxOpen />,
      title: "Carefully packaged",
      description:
        "Every order is packed with care, making it perfect for gifting."
    }
  ];

  return (
    <section className="w-full bg-[#fff8fb] py-9 sm:py-12 md:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* HEADING */}
        <div className="mx-auto mb-7 max-w-2xl text-center sm:mb-10 lg:mb-12">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[2px] text-pink-500 sm:text-sm sm:tracking-widest">
            The MakeItMine Promise
          </p>

          <h2 className="text-2xl font-bold leading-tight text-black sm:text-3xl md:text-4xl">
            Why Choose <span className="text-pink-500">MakeItMine?</span>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500 sm:text-base">
            We make creating something personal simple, special and memorable.
          </p>
        </div>

        {/* FEATURE CARDS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">

          {features.map((feature, index) => (
            <div
              key={index}
              className="group flex min-w-0 flex-col items-start gap-3 rounded-xl border border-pink-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100 sm:gap-4 sm:rounded-2xl sm:p-5 lg:p-4 xl:p-5"
            >
              {/* ICON */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-lg text-pink-500 transition duration-300 group-hover:bg-pink-500 group-hover:text-white sm:h-12 sm:w-12 sm:text-xl">
                {feature.icon}
              </div>

              {/* TITLE */}
              <h3 className="text-sm font-semibold leading-snug text-gray-900 sm:text-base">
                {feature.title}
              </h3>

              {/* DESCRIPTION */}
              <p className="text-xs leading-relaxed text-gray-500 sm:text-sm">
                {feature.description}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
