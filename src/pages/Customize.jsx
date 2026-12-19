
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toBlob } from "html-to-image";

import whiteMockup from "../assets/images/mockups/whiteT.jpeg";
import oatmealMockup from "../assets/images/mockups/oatT.jpeg";
import blushMockup from "../assets/images/mockups/softT.jpeg";
import charcoalMockup from "../assets/images/mockups/charcoalT.jpeg";

const fallbackImages = {
  Apparel:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
  Drinkware:
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800",
  "Home & Decor":
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800",
  "Tech & Accessories":
    "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=800",
};

const colorMockups = {
  White: whiteMockup,
  Oatmeal: oatmealMockup,
  "Soft Blush": blushMockup,
  Charcoal: charcoalMockup,
};

const colorOptions = [
  { name: "White", color: "bg-white" },
  { name: "Oatmeal", color: "bg-amber-100" },
  { name: "Soft Blush", color: "bg-pink-200" },
  { name: "Charcoal", color: "bg-gray-800" },
];

function Customize() {
  const previewRef = useRef(null);
  const fileInputRef = useRef(null);

  const [savingDesign, setSavingDesign] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const [view, setView] = useState("Front");
  const [activeTool, setActiveTool] = useState("upload");

  const [productColor, setProductColor] = useState(
    location.state?.selectedColor || "White"
  );

  const [size, setSize] = useState(location.state?.selectedSize || "M");
  const [placement, setPlacement] = useState("Front");
  const [printSize, setPrintSize] = useState("Medium");

  const [designText, setDesignText] = useState("");
  const [textColor, setTextColor] = useState("#000000");
  const [fontSize, setFontSize] = useState(20);

  const [uploadedPhoto, setUploadedPhoto] = useState("");
  const [photoFilter, setPhotoFilter] = useState("original");

  const [photoPosition, setPhotoPosition] = useState({ x: 50, y: 42 });
  const [textPosition, setTextPosition] = useState({ x: 50, y: 75 });

  const [photoScale, setPhotoScale] = useState(100);
  const [photoRotation, setPhotoRotation] = useState(0);
  const [textRotation, setTextRotation] = useState(0);

  const [selectedElement, setSelectedElement] = useState("photo");
  const [dragTarget, setDragTarget] = useState(null);

  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [uploading, setUploading] = useState(false);

  const category = String(product?.category || "")
    .trim()
    .toLowerCase();

  const isApparel = category === "apparel";

  const productImage = isApparel
    ? colorMockups[productColor] || whiteMockup
    : product?.images?.[0] ||
      product?.image ||
      fallbackImages[product?.category] ||
      "https://placehold.co/800x900?text=Product";

  const basePrice = Number(product?.price || 0);
  const printingPrice = 6;
  const totalPrice = basePrice + printingPrice;

  const filterStyle = {
    original: "none",
    bw: "grayscale(100%)",
    warm: "sepia(40%)",
  };

  const getSnapshot = () => ({
    designText,
    textColor,
    fontSize,
    uploadedPhoto,
    photoPosition,
    textPosition,
    photoScale,
    photoRotation,
    textRotation,
    photoFilter,
  });

  const saveHistory = () => {
    setHistory((previous) => [...previous.slice(-19), getSnapshot()]);
    setFuture([]);
  };

  const applySnapshot = (snapshot) => {
    setDesignText(snapshot.designText);
    setTextColor(snapshot.textColor);
    setFontSize(snapshot.fontSize);
    setUploadedPhoto(snapshot.uploadedPhoto);
    setPhotoPosition(snapshot.photoPosition);
    setTextPosition(snapshot.textPosition);
    setPhotoScale(snapshot.photoScale);
    setPhotoRotation(snapshot.photoRotation);
    setTextRotation(snapshot.textRotation);
    setPhotoFilter(snapshot.photoFilter);
  };

  const handleUndo = () => {
    if (!history.length) return;

    const previous = history[history.length - 1];

    setFuture((items) => [getSnapshot(), ...items]);
    applySnapshot(previous);
    setHistory((items) => items.slice(0, -1));
  };

  const handleRedo = () => {
    if (!future.length) return;

    const next = future[0];

    setHistory((items) => [...items, getSnapshot()]);
    applySnapshot(next);
    setFuture((items) => items.slice(1));
  };

  // Upload customer's original photo.
  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please upload a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    if (!product?._id) {
      alert("Product information is missing. Please select a product again.");
      event.target.value = "";
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before uploading your photo.");
      event.target.value = "";
      navigate("/login");
      return;
    }

    try {
      setUploading(true);
      saveHistory();

      const formData = new FormData();

      formData.append("image", file);
      formData.append("productId", product._id);

      formData.append(
        "designDetails",
        JSON.stringify({
          designText,
          textColor,
          fontSize,
          photoFilter,
          photoPosition,
          textPosition,
          photoScale,
          photoRotation,
          textRotation,
          placement,
          printSize,
          productColor,
          size,
        })
      );

      const response = await fetch(
        "https://makeitmine-backend.onrender.com/api/products/upload-customer-photo",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Photo upload failed.");
      }

      const imageUrl = data.customerPhoto?.imageUrl;

      if (!imageUrl) {
        throw new Error("The server did not return an image URL.");
      }

      setUploadedPhoto(imageUrl);
      setSelectedElement("photo");
      setPhotoPosition({ x: 50, y: 42 });

      alert("Photo uploaded and saved successfully!");
    } catch (error) {
      console.error("Customer photo upload error:", error);
      alert(error.message || "Unable to upload photo.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // Drag design elements around the preview.
  const handlePointerDown = (event, target) => {
    event.preventDefault();
    event.stopPropagation();

    event.currentTarget.setPointerCapture(event.pointerId);

    saveHistory();
    setSelectedElement(target);
    setDragTarget(target);
  };

  const handlePointerMove = (event) => {
    if (!dragTarget) return;

    const bounds = event.currentTarget.getBoundingClientRect();

    const x = Math.max(
      5,
      Math.min(95, ((event.clientX - bounds.left) / bounds.width) * 100)
    );

    const y = Math.max(
      5,
      Math.min(95, ((event.clientY - bounds.top) / bounds.height) * 100)
    );

    if (dragTarget === "photo") {
      setPhotoPosition({ x, y });
    }

    if (dragTarget === "text") {
      setTextPosition({ x, y });
    }
  };

  const handleReset = () => {
    saveHistory();

    setUploadedPhoto("");
    setDesignText("");
    setPhotoFilter("original");
    setPhotoPosition({ x: 50, y: 42 });
    setTextPosition({ x: 50, y: 75 });
    setPhotoScale(100);
    setPhotoRotation(0);
    setTextRotation(0);
    setSelectedElement("photo");
  };


  // Save customized design to wishlist.
  const handleSaveDesign = async () => {
    if (!product?._id) {
      alert("Product information is missing.");
      return;
    }

    if (!uploadedPhoto && !designText.trim()) {
      alert("Please upload a photo or add some text to your design.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before saving your design.");
      navigate("/login");
      return;
    }

    if (!previewRef.current || uploading || savingDesign) return;

    try {
      setSavingDesign(true);
      setIsExporting(true);

      await new Promise((resolve) => requestAnimationFrame(resolve));

      const blob = await toBlob(previewRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      if (!blob) {
        throw new Error("Could not create your design preview.");
      }

      const formData = new FormData();
      formData.append("image", blob, "customized-product.png");
      formData.append("productId", product._id);

      const response = await fetch(
        "https://makeitmine-backend.onrender.com/api/products/upload-design-preview",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Design preview upload failed.");
      }

      if (!data.previewImage) {
        throw new Error("The server did not return the preview image.");
      }

      const newWishlistItem = {
        _id: `custom-${Date.now()}`,
        productId: product._id,
        name: `Custom ${product.name}`,
        price: totalPrice,
        image: data.previewImage,
        images: [data.previewImage],
        isCustomDesign: true,
        uploadedPhoto,
        designText,
        designDetails: {
          placement,
          printSize,
          productColor,
          size: isApparel ? size : null,
          designText,
          textColor,
          fontSize,
          photoFilter,
          photoPosition,
          textPosition,
          photoScale,
          photoRotation,
          textRotation,
        },
      };

      let existingWishlist = [];

      try {
        existingWishlist = JSON.parse(
          localStorage.getItem("wishlist") || "[]"
        );

        if (!Array.isArray(existingWishlist)) {
          existingWishlist = [];
        }
      } catch {
        existingWishlist = [];
      }

      localStorage.setItem(
        "wishlist",
        JSON.stringify([...existingWishlist, newWishlistItem])
      );

      alert("Your customized design has been saved to your wishlist!");
      navigate("/wishlist");
    } catch (error) {
      console.error("Save design error:", error);
      alert(error.message || "Unable to save your design.");
    } finally {
      setIsExporting(false);
      setSavingDesign(false);
    }
  };

  // Capture the complete customized product and add it to cart.
  const handleAddToCart = async () => {
    if (!product?._id) {
      alert("Product information is missing.");
      return;
    }

    if (!uploadedPhoto && !designText.trim()) {
      alert("Please upload a photo or add some text to your design.");
      return;
    }

    if (uploading || savingDesign) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before adding your design to cart.");
      navigate("/login");
      return;
    }

    if (!previewRef.current) {
      alert("Product preview is not ready. Please try again.");
      return;
    }

    try {
      setSavingDesign(true);
      setIsExporting(true);

      // Wait for React to remove editor-only borders and outlines.
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const blob = await toBlob(previewRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      if (!blob) {
        throw new Error("Could not create your design preview.");
      }

      // Upload the combined preview image.
      const formData = new FormData();

      formData.append("image", blob, "customized-product.png");
      formData.append("productId", product._id);

      const response = await fetch(
        "https://makeitmine-backend.onrender.com/api/products/upload-design-preview",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Design preview upload failed.");
      }

      if (!data.previewImage) {
        throw new Error("The server did not return the preview image.");
      }

      // Keep both the combined preview and original design information.
      const newItem = {
        id: Date.now(),
        productId: product._id,
        name: product.name,
        price: totalPrice,
        quantity: 1,

        size: isApparel ? size : null,
        color: productColor,

        placement,
        printSize,

        image: productImage,
        previewImage: data.previewImage,

        // Original uploaded image is kept for printing.
        uploadedPhoto,

        // Original editable design settings are also preserved.
        designDetails: {
          placement,
          printSize,
          productColor,
          size: isApparel ? size : null,
          designText,
          textColor,
          fontSize,
          photoFilter,
          photoPosition,
          textPosition,
          photoScale,
          photoRotation,
          textRotation,
        },

        designText,
        textColor,
        fontSize,
        photoFilter,
        photoPosition,
        textPosition,
        photoScale,
        photoRotation,
        textRotation,
      };

      let existingCart = [];

      try {
        existingCart = JSON.parse(
          localStorage.getItem("cartItems") || "[]"
        );

        if (!Array.isArray(existingCart)) {
          existingCart = [];
        }
      } catch {
        existingCart = [];
      }

      localStorage.setItem(
        "cartItems",
        JSON.stringify([...existingCart, newItem])
      );

      alert("Your customized product has been added to cart!");
      navigate("/cart");
    } catch (error) {
      console.error("Add customized product error:", error);
      alert(error.message || "Unable to save your customized product.");
    } finally {
      setIsExporting(false);
      setSavingDesign(false);
    }
  };

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold">No product selected</h2>

        <p className="mt-2 text-sm text-gray-500">
          Please select a product before opening the customization studio.
        </p>

        <Link
          to="/shop"
          className="mt-5 rounded-full bg-black px-6 py-3 text-sm text-white transition hover:bg-pink-500"
        >
          Go to Shop
        </Link>
      </main>
    );
  }

  const toolButtonClass = (tool) =>
    `rounded-lg px-2 py-3 text-xs font-medium transition sm:text-sm ${
      activeTool === tool
        ? "bg-black text-white"
        : "bg-gray-100 text-gray-700 hover:bg-pink-100"
    }`;

  const panelClass =
    "min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5";

  return (
    <div className="min-h-screen bg-[#f8f7f8]">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-pink-100 bg-white px-3 py-3 shadow-sm sm:px-5 lg:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Link
              to={`/product/${product._id}`}
              className="shrink-0 rounded-full bg-gray-100 px-3 py-2 text-xs transition hover:bg-pink-100 sm:px-4 sm:text-sm"
            >
              ← Back
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-sm font-bold text-white">
                M
              </span>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-black sm:text-base">
                  {product.name}
                </h2>

                <p className="hidden text-xs text-gray-500 sm:block">
                  {product.category} · Custom Design Studio
                </p>
              </div>
            </div>
          </div>

          <div className="order-3 flex w-full justify-center gap-1 rounded-full bg-gray-100 p-1 sm:order-none sm:w-auto">
            {["Front", "Back", "Sleeve"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setView(item);
                  setPlacement(item);
                }}
                className={`flex-1 rounded-full px-4 py-2 text-xs transition sm:flex-none sm:px-5 sm:text-sm ${
                  view === item
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="ml-auto flex shrink-0 gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!history.length}
              className="rounded-lg border px-2.5 py-2 text-xs transition hover:bg-pink-50 disabled:opacity-40 sm:px-3 sm:text-sm"
            >
              ↶ Undo
            </button>

            <button
              type="button"
              onClick={handleRedo}
              disabled={!future.length}
              className="rounded-lg border px-2.5 py-2 text-xs transition hover:bg-pink-50 disabled:opacity-40 sm:px-3 sm:text-sm"
            >
              ↷ Redo
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border px-2.5 py-2 text-xs transition hover:bg-pink-50 sm:px-3 sm:text-sm"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE */}
      <main className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-4 p-3 sm:p-5 lg:grid-cols-12 lg:gap-5 lg:p-6">
        {/* LEFT DESIGN TOOLS */}
        <aside className="min-w-0 lg:col-span-3">
          <section className={panelClass}>
            <h2 className="mb-4 text-lg font-semibold text-black">
              Design Tools
            </h2>

            <div className="mb-5 grid grid-cols-3 gap-2">
              {[
                { id: "upload", label: "Upload" },
                { id: "text", label: "Add Text" },
                { id: "tools", label: "Tools" },
              ].map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={toolButtonClass(tool.id)}
                >
                  {tool.label}
                </button>
              ))}
            </div>

            {/* UPLOAD TOOL */}
            {activeTool === "upload" && (
              <>
                <div className="rounded-xl border-2 border-dashed border-pink-200 bg-pink-50/50 p-5 text-center sm:p-6">
                  <div className="mb-3 text-3xl">☁️</div>

                  <h3 className="mb-2 text-sm font-semibold sm:text-base">
                    Upload Your Photo
                  </h3>

                  <p className="mb-4 text-xs leading-relaxed text-gray-500 sm:text-sm">
                    JPG, PNG or WebP · Maximum 5 MB
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || savingDesign}
                    className="w-full rounded-full bg-black px-4 py-3 text-sm text-white transition hover:bg-pink-500 disabled:opacity-50 sm:w-auto"
                  >
                    {uploading ? "Uploading..." : "Upload from Device"}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                {uploading && (
                  <p className="mt-3 text-center text-sm text-blue-600">
                    Uploading your photo. Please wait...
                  </p>
                )}

                {uploadedPhoto && (
                  <div className="mt-5">
                    <p className="mb-3 text-sm font-semibold">Your Photo</p>

                    <img
                      src={uploadedPhoto}
                      alt="Uploaded design"
                      className="max-h-48 w-full rounded-xl border object-contain"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        saveHistory();
                        setUploadedPhoto("");
                      }}
                      className="mt-3 text-sm text-red-600 hover:underline"
                    >
                      Remove Photo
                    </button>
                  </div>
                )}
              </>
            )}

            {/* TEXT TOOL */}
            {activeTool === "text" && (
              <div>
                <h3 className="mb-3 text-sm font-semibold">Add Your Text</h3>

                <input
                  type="text"
                  placeholder="Enter your text"
                  value={designText}
                  onFocus={() => setSelectedElement("text")}
                  onChange={(e) => setDesignText(e.target.value)}
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-pink-500"
                />

                <button
                  type="button"
                  onClick={() => {
                    saveHistory();
                    setDesignText("Your text here");
                    setSelectedElement("text");
                  }}
                  className="mt-3 rounded-full bg-black px-4 py-2.5 text-sm text-white transition hover:bg-pink-500"
                >
                  Add Text
                </button>

                <div className="mt-5">
                  <label className="flex justify-between text-sm font-medium">
                    <span>Font Size</span>
                    <span>{fontSize}px</span>
                  </label>

                  <input
                    type="range"
                    min="10"
                    max="40"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="mt-3 w-full accent-pink-500"
                  />
                </div>

                <div className="mt-4">
                  <label className="text-sm font-semibold">Text Color</label>

                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="mt-2 block h-10 w-14 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    saveHistory();
                    setDesignText("");
                  }}
                  className="mt-5 text-sm text-red-600 hover:underline"
                >
                  Remove Text
                </button>
              </div>
            )}

            {/* PHOTO TOOLS */}
            {activeTool === "tools" && (
              <div>
                <h3 className="mb-3 text-sm font-semibold">Photo Filters</h3>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "original", label: "Original" },
                    { id: "bw", label: "B&W" },
                    { id: "warm", label: "Warm" },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => {
                        saveHistory();
                        setPhotoFilter(filter.id);
                      }}
                      className={`rounded-lg px-2 py-2.5 text-xs transition sm:text-sm ${
                        photoFilter === filter.id
                          ? "bg-black text-white"
                          : "bg-gray-100 hover:bg-pink-100"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-gray-500">
                  Select your photo and use the positioning controls to adjust it.
                </p>
              </div>
            )}
          </section>
        </aside>

        {/* CENTER PREVIEW */}
        <section className="min-w-0 rounded-2xl border border-gray-200 bg-gray-100 p-3 sm:p-5 lg:col-span-6 lg:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-black sm:text-lg">
              Live Preview
            </h2>

            <span className="text-[11px] text-gray-500 sm:text-xs">
              Drag design elements to move them
            </span>
          </div>

          <div className="flex w-full justify-center">
            {/* This entire element becomes the combined cart preview. */}
            <div
              ref={previewRef}
              className="relative w-full max-w-[430px] touch-none select-none overflow-hidden rounded-xl bg-white"
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDragTarget(null)}
              onPointerCancel={() => setDragTarget(null)}
            >
              <img
                key={productImage}
                src={productImage}
                alt={`${product.name} in ${productColor}`}
                onError={(e) => {
                  console.error("Mockup image failed to load:", productImage);
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://placehold.co/800x900?text=Mockup+Not+Found";
                }}
                className="block aspect-[3/2] w-full rounded-xl object-contain"
                draggable="false"
              />

              {/* Hide editor border when exporting the final image. */}
              {!isExporting && (
                <div className="pointer-events-none absolute inset-[20%] border-2 border-dashed border-pink-400/70" />
              )}

              {/* Uploaded Photo */}
              {uploadedPhoto && (
                <div
  onPointerDown={(e) => handlePointerDown(e, "photo")}
  className={`absolute cursor-move ${
    !isExporting && selectedElement === "photo"
      ? "outline outline-2 outline-[#E83E9B]"
      : ""
  }`}
  style={{
    left: `${photoPosition.x}%`,
    top: `${photoPosition.y}%`,
    width: "45%",
    transform: `translate(-50%, -50%) rotate(${photoRotation}deg) scale(${photoScale / 100})`,
    transformOrigin: "center",
    touchAction: "none",
  }}
>
  <img
    src={uploadedPhoto}
    alt="Your uploaded design"
    crossOrigin="anonymous"
    draggable="false"
    className="pointer-events-none block h-auto w-full object-contain"
    style={{ filter: filterStyle[photoFilter] }}
  />
</div>
              )}

              {/* Custom Text */}
              {designText && (
                <div
                  onPointerDown={(e) => handlePointerDown(e, "text")}
                  className={`absolute max-w-[90%] cursor-move break-words text-center ${
                    !isExporting && selectedElement === "text"
                      ? "outline outline-2 outline-pink-500"
                      : ""
                  }`}
                  style={{
                    left: `${textPosition.x}%`,
                    top: `${textPosition.y}%`,
                    transform: `translate(-50%, -50%) rotate(${textRotation}deg)`,
                    color: textColor,
                    fontSize: `clamp(10px, ${fontSize / 430 * 100}vw, ${fontSize}px)`,
                    fontWeight: "bold",
                    textShadow: "0 1px 3px rgba(255,255,255,0.5)",
                    touchAction: "none",
                  }}
                >
                  {designText}
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-gray-500 sm:text-sm">
            {view} View · Design Preview
          </p>

          {view !== "Front" && (
            <p className="mt-1 text-center text-xs text-amber-700">
              The current mockups show the front of the T-shirt only.
            </p>
          )}
        </section>

        {/* RIGHT PRODUCT SETTINGS */}
        <aside className="min-w-0 lg:col-span-3">
          <section className={panelClass}>
            <h2 className="mb-5 text-lg font-semibold text-black">
              Product Settings
            </h2>

            {/* PRODUCT COLOR */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold">Product Color</h3>

              <div className="flex flex-wrap gap-3">
                {colorOptions.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setProductColor(item.name)}
                    title={item.name}
                    aria-label={item.name}
                    aria-pressed={productColor === item.name}
                    className={`h-9 w-9 rounded-full border-2 ${item.color} ${
                      productColor === item.name
                        ? "border-pink-500 ring-2 ring-pink-200"
                        : "border-gray-300"
                    }`}
                  />
                ))}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Selected: {productColor}
              </p>
            </div>

            {/* SIZE AND PLACEMENT */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {isApparel && (
                <div className="min-w-0">
                  <label className="text-sm font-semibold">Size</label>

                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="mt-2 w-full rounded-lg border p-3 text-sm"
                  >
                    {["XS", "S", "M", "L", "XL"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="min-w-0">
                <label className="text-sm font-semibold">Placement</label>

                <select
                  value={placement}
                  onChange={(e) => {
                    setPlacement(e.target.value);
                    setView(e.target.value);
                  }}
                  className="mt-2 w-full rounded-lg border p-3 text-sm"
                >
                  <option>Front</option>
                  <option>Back</option>
                  <option>Sleeve</option>
                </select>
              </div>
            </div>

            {/* PRINT SIZE */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold">Print Size</h3>

              <div className="grid grid-cols-3 gap-2">
                {["Small", "Medium", "Large"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPrintSize(item)}
                    className={`rounded-lg py-2.5 text-xs transition sm:text-sm ${
                      printSize === item
                        ? "bg-black text-white"
                        : "bg-gray-100 hover:bg-pink-100"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* POSITIONING */}
            <div className="mb-6 border-t pt-5">
              <h3 className="mb-4 text-sm font-semibold">
                Positioning · {selectedElement === "photo" ? "Photo" : "Text"}
              </h3>

              {selectedElement === "photo" ? (
                <>
                  <label className="mb-4 flex flex-col gap-2 text-sm">
                    <span>Scale: {photoScale}%</span>

                   <input
  type="range"
  min="25"
  max="200"
  step="5"
  value={photoScale}
  onChange={(e) => setPhotoScale(Number(e.target.value))}
  className="w-full accent-[#E83E9B]"
/>
                  </label>

                  <label className="flex flex-col gap-2 text-sm">
                    <span>Rotate: {photoRotation}°</span>

                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={photoRotation}
                      onChange={(e) => setPhotoRotation(Number(e.target.value))}
                      className="w-full accent-pink-500"
                    />
                  </label>
                </>
              ) : (
                <label className="flex flex-col gap-2 text-sm">
                  <span>Rotate: {textRotation}°</span>

                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={textRotation}
                    onChange={(e) => setTextRotation(Number(e.target.value))}
                    className="w-full accent-pink-500"
                  />
                </label>
              )}
            </div>

            {/* PRICE SUMMARY */}
            <div className="rounded-xl border border-pink-100 bg-[#fff8fb] p-4">
              <h3 className="mb-4 font-semibold">Price Summary</h3>

              <div className="mb-3 flex justify-between gap-2 text-sm">
                <span className="text-gray-500">Base product price</span>
                <span>${basePrice.toFixed(2)}</span>
              </div>

              <div className="mb-3 flex justify-between gap-2 text-sm">
                <span className="text-gray-500">Printing charges</span>
                <span>${printingPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-between gap-2 border-t border-pink-200 pt-3 font-bold">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={uploading || savingDesign}
                className="mt-5 w-full rounded-full bg-black px-3 py-3.5 text-sm font-semibold text-white transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingDesign
                  ? "Saving Your Design..."
                  : uploading
                    ? "Please wait..."
                    : `Add to Cart · $${totalPrice.toFixed(2)}`}
              </button>

              
<button
  type="button"
  onClick={handleSaveDesign}
  disabled={savingDesign || uploading}
  className="mt-3 w-full rounded-full border border-gray-300 py-3 text-sm transition hover:border-pink-400 hover:bg-white disabled:opacity-50"
>
  {savingDesign ? "Saving Design..." : "Save Design"}
</button>

            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}

export default Customize;
