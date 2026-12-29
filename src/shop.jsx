
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, STORAGE_URL } from '../config';

function Shop() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Gallery modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const imageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `${STORAGE_URL}/${path}`;
  };

  // Merr fotografinë kryesore dhe të gjitha fotografitë tjera
  const getProductImages = (product) => {
    const galleryImages = (product.images || [])
      .map((item) => item.image || item.image_path || item.path || item.url)
      .filter(Boolean);

    const allImages = [
      ...(product.image ? [product.image] : []),
      ...galleryImages,
    ];

    return [...new Set(allImages)];
  };

  useEffect(() => {
    fetch(`${API_URL}/api/products`, {
      headers: {
        Accept: "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load products.");
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
      })
      .catch(() => {
        setError("Failed to fetch products.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const openGallery = (product) => {
    setSelectedProduct(product);
    setSelectedImageIndex(0);
  };

  const closeGallery = () => {
    setSelectedProduct(null);
    setSelectedImageIndex(0);
  };

  const selectedImages = selectedProduct
    ? getProductImages(selectedProduct)
    : [];

  const nextImage = () => {
    setSelectedImageIndex((current) =>
      (current + 1) % selectedImages.length
    );
  };

  const previousImage = () => {
    setSelectedImageIndex((current) =>
      (current - 1 + selectedImages.length) % selectedImages.length
    );
  };

  // Mbyllja e galerisë me Escape dhe navigimi me tastierë
  useEffect(() => {
    if (!selectedProduct) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeGallery();
      if (event.key === "ArrowRight") nextImage();
      if (event.key === "ArrowLeft") previousImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProduct, selectedImages.length]);

  return (
    <main className="shop-page">

      {/* HERO SECTION */}

      <section
  className="shop-hero"
  style={{
    backgroundImage: "url('/images/background.JPG')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
>
        <span className="shop-subtitle">HANDMADE WITH LOVE</span>

        <h1>Discover Our Collection</h1>

        <p>
          Thoughtfully created pieces, made to bring beauty
          and elegance to your everyday life.
        </p>

        <a href="#collection" className="shop-explore">
          Explore Collection ↓
        </a>
      </section>

      {/* COLLECTION */}

      <section className="shop-collection" id="collection">

        <div className="shop-section-heading">
          <div>
            <span className="shop-subtitle">OUR PRODUCTS</span>
            <h2>Our Collection</h2>
            <p>Discover something special.</p>
          </div>

          <span className="product-count">
            {products.length} Products
          </span>
        </div>

        {/* SEARCH */}

        <div className="shop-toolbar">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* CATEGORY FILTER */}

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category ? "category-active" : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* LOADING */}

        {loading && (
          <div className="shop-message">
            <div className="shop-loader"></div>
            <p>Preparing our collection...</p>
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="shop-message shop-error">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="shop-message">
            <h3>No products found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

        {/* PRODUCT GRID */}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="products shop-products">
            {filteredProducts.map((product) => {
              const images = getProductImages(product);

              return (
                <article
                  className="product-card shop-product-card"
                  key={product.id}
                >

                  <div
                    className="product-image shop-product-image"
                    onClick={() => images.length > 0 && openGallery(product)}
                    style={{
                      cursor: images.length > 0 ? "pointer" : "default",
                    }}
                  >
                    {images.length > 0 ? (
                      <img
                        src={imageUrl(images[0])}
                        alt={product.name}
                      />
                    ) : (
                      <span>No image available</span>
                    )}

                    <span className="handmade-label">
                      HANDMADE
                    </span>

                    {images.length > 1 && (
                      <span className="shop-image-count">
                        {images.length} Photos
                      </span>
                    )}
                  </div>

                  <div className="shop-product-info">

                    <span className="shop-product-category">
                      {product.category || "Collection"}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="shop-description">
                      {product.description || "Beautifully handmade for you."}
                    </p>

                    {images.length > 1 && (
                      <button
                        className="shop-view-gallery"
                        onClick={() => openGallery(product)}
                      >
                        View all photos ({images.length}) →
                      </button>
                    )}

                    <div className="shop-product-bottom">
                      <span className="price">
                        €{Number(product.price).toFixed(2)}
                      </span>

                      <button
                        onClick={() =>
                          navigate("/order", { state: { product } })
                        }
                      >
                        Order Now <span>→</span>
                      </button>
                    </div>

                  </div>
                </article>
              );
            })}
          </div>
        )}

      </section>

      {/* GALLERY MODAL */}

      {selectedProduct && selectedImages.length > 0 && (
        <div
          className="shop-gallery-overlay"
          onClick={closeGallery}
        >
          <div
            className="shop-gallery-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="shop-gallery-close"
              onClick={closeGallery}
              aria-label="Close gallery"
            >
              ×
            </button>

            <div className="shop-gallery-heading">
              <span className="shop-subtitle">PRODUCT GALLERY</span>
              <h2>{selectedProduct.name}</h2>
              <p>
                {selectedImageIndex + 1} / {selectedImages.length}
              </p>
            </div>

            <div className="shop-gallery-main">

              {selectedImages.length > 1 && (
                <button
                  className="shop-gallery-arrow"
                  onClick={previousImage}
                  aria-label="Previous image"
                >
                  ‹
                </button>
              )}

              <img
                src={imageUrl(selectedImages[selectedImageIndex])}
                alt={`${selectedProduct.name} ${selectedImageIndex + 1}`}
              />

              {selectedImages.length > 1 && (
                <button
                  className="shop-gallery-arrow"
                  onClick={nextImage}
                  aria-label="Next image"
                >
                  ›
                </button>
              )}

            </div>

            {selectedImages.length > 1 && (
              <div className="shop-gallery-thumbnails">
                {selectedImages.map((image, index) => (
                  <button
                    key={index}
                    className={
                      selectedImageIndex === index
                        ? "shop-thumbnail active"
                        : "shop-thumbnail"
                    }
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <img
                      src={imageUrl(image)}
                      alt={`Photo ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}

            <button
              className="shop-gallery-order"
              onClick={() =>
                navigate("/order", {
                  state: { product: selectedProduct },
                })
              }
            >
              Order This Product →
            </button>

          </div>
        </div>
      )}

      {/* FOOTER MESSAGE */}

      <section className="shop-footer-message">
        <span>MADE WITH CARE</span>
        <h2>Every detail tells a story.</h2>
        <p>Thank you for supporting handmade creations.</p>
      </section>

    </main>
  );
}

export default Shop;
