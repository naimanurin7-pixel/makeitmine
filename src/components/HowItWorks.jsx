
const steps = [
  {
    number: "01",
    icon: "shopping_bag",
    title: "Choose a product",
    description:
      "Select from our collection of apparel, mugs, cushions, tote bags and more.",
  },
  {
    number: "02",
    icon: "tune",
    title: "Upload your photo and customize",
    description:
      "Upload your photos, add text, choose colors and customize your product just the way you like.",
  },
  {
    number: "03",
    icon: "local_shipping",
    title: "Preview and place your order",
    description:
      "Preview your personalized design, save your creation and place your order with ease.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">

        {/* HEADING */}
        <div className="mb-8 sm:mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-pink-600 sm:text-sm sm:tracking-[3px]">
            Simple process
          </p>

          <h2 className="text-2xl font-bold text-black sm:text-3xl md:text-4xl">
            How It <span className="text-pink-600">Works</span>
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
            Three thoughtful steps from your imagination to your doorstep.
          </p>
        </div>

        {/* STEPS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">

          {steps.map((step) => (
            <div
              key={step.number}
              className="group rounded-2xl border border-pink-100 bg-[#fff7fa] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100 sm:p-6 md:p-7"
            >

              {/* ICON AND NUMBER */}
              <div className="mb-5 flex items-center justify-between sm:mb-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-100 transition-colors duration-300 group-hover:bg-pink-600 sm:h-12 sm:w-12">
                  <span className="material-symbols-outlined text-xl text-pink-600 transition-colors duration-300 group-hover:text-white sm:text-2xl">
                    {step.icon}
                  </span>
                </div>

                <span className="text-2xl font-bold text-pink-200 sm:text-3xl">
                  {step.number}
                </span>
              </div>

              {/* CONTENT */}
              <h3 className="mb-2 text-base font-bold leading-snug text-black sm:mb-3 sm:text-lg">
                {step.title}
              </h3>

              <p className="text-sm leading-6 text-gray-600">
                {step.description}
              </p>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
