
function InspirationGallery() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold">
              Inspiration Gallery
            </h2>

            <p className="text-gray-500 mt-2">
              Real creations made by our community—from Sunday morning mugs to wearable travel diaries.
            </p>
          </div>

          <a href="#" className="font-semibold hover:underline">
            Explore templates
          </a>
        </div>

        {/* Gallery Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Card 1 */}
          <figure className="bg-white border rounded-lg p-3">
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrBz67YVrvpOUyf546bkpc80HWGCUYqdUZopjHVL-WC-V8yaq5dfPiOpslwhiicYi-a2UdoKxLiywxxb3vZRPgHfkw7hQRQ-QKXZw2B6Qy5lj7qsFLtDg-43gvi2pOOUavBilMWMsfLFhKGkBofErSxd9tdRAMTh5eOzPwStGQhN3LtmjrEgiOt3VFmNxZCXhJwIu9lIRRihj7DXs-s4qizo--k4xXE7WjBR6g7Rx-IqZuSKjQ"
              alt="Family portrait printed on a mug"
              className="w-full aspect-square object-cover rounded-md"
            />

            <figcaption className="mt-3">
              <h3 className="font-semibold">Family Morning Mug</h3>
              <p className="text-sm text-gray-500 mt-1">
                Full-wrap ceramic gloss
              </p>
            </figcaption>
          </figure>

          {/* Card 2 */}
          <figure className="bg-white border rounded-lg p-3">
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrA6Ea9mcsPKCbvYTQuFm6GuHqGVPl72DYAeuxsF98KRerAhxqhuQo2CeG4LQGqD_lBJzeUgj5Lm1NTC7Q9Y4lSjXoHpGwA9p7tyww9Dmc1Ucvc2wBHi8K4rtYI-Fb2PJAPBj-O_4CegmT1vrdDU07DTkwL60nuPrs9qLVIj8zs9x-RVr8BA3p8IZYPrKr6I8VOF1Ckh-kw_2ozeCqNnJ-yUqQTG5-B_VRP1g3iUD0w0hwpfFAZO_Fb2ccYWRA"
              alt="Coastal photo printed on a T-shirt"
              className="w-full aspect-square object-cover rounded-md"
            />

            <figcaption className="mt-3">
              <h3 className="font-semibold">Golden Hour Tee</h3>
              <p className="text-sm text-gray-500 mt-1">
                DTG print on 240gsm cotton
              </p>
            </figcaption>
          </figure>

          {/* Card 3 */}
          <figure className="bg-white border rounded-lg p-3">
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrBxiwyC-5RgT8DiWY3BuupJMTBE1hO3UDM40FynsSnzLfKPyNWXQ9rnAuQTyOUnfOQnCEvXIOE1iy5fzga37RybTjsLkzilufRVxXKQyK6o_OnbHyMAnz2fY0uOfGU8nKCVKGLXdiE8NvrVyD7CtHL_Gb82JTSA9z-pR91FpfG9mY6YBR4J1a6r3MF02HIxWOr4TVx4quxPNljCJaWMN6ej5RZ9CtHQTQ0OsYiBV9qmv35IoA"
              alt="Personalized phone case"
              className="w-full aspect-square object-cover rounded-md"
            />

            <figcaption className="mt-3">
              <h3 className="font-semibold">Travel Collage Case</h3>
              <p className="text-sm text-gray-500 mt-1">
                Matte impact-shield shell
              </p>
            </figcaption>
          </figure>

          {/* Card 4 */}
          <figure className="bg-white border rounded-lg p-3">
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrDzAlj64WcJqFi-oJTHYtkNhe5Sqzt4fWTY9l0FQgArGv7kwA1Elf2P_Jdtq8pNJsKjZ6ltXWbNmDw2dnQZlcCQeGQ1qNZ2ZxOlinfGPLACP1ncErBVm_7qhF23f3iUCN0LkYWIEkpRDwYEgIhQ1EkxtcDP-XXDQNaYuGl0aWzUVxHQb6UQMiXoTDMeoVu9mn6d0OPHU6uSXaWUwQ2KuZWJjmKZQ-CJB-3HLuY2x4clVTUgwkgTyw"
              alt="Botanical print on a cushion"
              className="w-full aspect-square object-cover rounded-md"
            />

            <figcaption className="mt-3">
              <h3 className="font-semibold">Botanical Linen Cushion</h3>
              <p className="text-sm text-gray-500 mt-1">
                Soft-touch woven linen
              </p>
            </figcaption>
          </figure>

        </div>
      </div>
    </section>
  );
}

export default InspirationGallery;
