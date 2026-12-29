
import { useEffect, useState } from "react";
import { API_URL, STORAGE_URL } from '../config';

const IMAGE_BASE_URL = `${STORAGE_URL}/`;

function Admin() {
  const [products, setProducts] = useState([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImages, setExistingImages] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  // Ngarkimi i produkteve
  const loadProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not load products.");
      }

      const data = await response.json();
      setProducts(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Krijimi i preview për fotot e reja të galerisë
  useEffect(() => {
    const urls = galleryFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setGalleryPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryFiles]);

  // Preview për foton kryesore
  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  // Pastro formularin
  const resetForm = () => {
    setName("");
    setPrice("");
    setCategory("");
    setStock("");
    setDescription("");
    setImage(null);
    setGalleryFiles([]);
    setExistingImages([]);
    setEditingId(null);
    setError("");
  };

  // Zgjedhja e fotografive shtesë
  const handleGalleryChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (selectedFiles.length > 10) {
      setError("You can select up to 10 additional images at once.");
      e.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setError("Please select image files only.");
      e.target.value = "";
      return;
    }

    const tooLarge = selectedFiles.find(
      (file) => file.size > 20 * 1024 * 1024
    );

    if (tooLarge) {
      setError("Each image must be smaller than 20 MB.");
      e.target.value = "";
      return;
    }

    setGalleryFiles((previous) => [
      ...previous,
      ...selectedFiles,
    ]);

    setError("");
    e.target.value = "";
  };

  // Largo fotografi të zgjedhur para ruajtjes
  const removeNewImage = (index) => {
    setGalleryFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Shto ose përditëso produktin
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const productData = new FormData();

    productData.append("name", name);
    productData.append("price", price);
    productData.append("category", category);
    productData.append("stock", stock);
    productData.append("description", description);

    if (image) {
      productData.append("image", image);
    }

    galleryFiles.forEach((file) => {
      productData.append("images[]", file);
    });

    if (editingId) {
      productData.append("_method", "PUT");
    }

    try {
      const response = await fetch(
        editingId
        ? `${API_URL}/api/products/${editingId}`
: `${API_URL}/api/products`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: productData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : data.message;

        throw new Error(
          validationErrors || "Something went wrong."
        );
      }

      alert(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Hap produktin për editim
  const editProduct = (product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price);
    setCategory(product.category || "");
    setStock(product.stock);
    setDescription(product.description || "");
    setImage(null);
    setGalleryFiles([]);
    setExistingImages(product.images || []);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Fshi një fotografi të ruajtur në galeri
  const deleteGalleryImage = async (imageId) => {
    if (!window.confirm("Delete this image?")) {
      return;
    }

    setDeletingImageId(imageId);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/product-images/${imageId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not delete image."
        );
      }

      setExistingImages((previous) =>
        previous.filter((item) => item.id !== imageId)
      );

      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingImageId(null);
    }
  };

  // Fshi produktin
  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not delete product.");
      }

      alert("Product deleted successfully!");

      await loadProducts();

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <p style={styles.eyebrow}>MANAGEMENT</p>

        <h1 style={styles.heading}>Admin Dashboard</h1>

        <p style={styles.subtitle}>
          Manage your handmade collection.
        </p>

        {/* Statistics */}
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>

          <div style={styles.statCard}>
            <p>Total Stock</p>
            <h2>
              {products.reduce(
                (total, product) =>
                  total + Number(product.stock),
                0
              )}
            </h2>
          </div>
        </div>

        {/* Product Form */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit} style={styles.form}>
            <label style={styles.label}>Product Name</label>
            <input
              style={styles.input}
              placeholder="Enter product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label style={styles.label}>Price (€)</label>
            <input
              style={styles.input}
              type="number"
              min="0"
              step="0.01"
              placeholder="Enter price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            <label style={styles.label}>Category</label>
            <input
              style={styles.input}
              placeholder="Enter category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />

            <label style={styles.label}>Stock</label>
            <input
              style={styles.input}
              type="number"
              min="0"
              placeholder="Enter stock quantity"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />

            <label style={styles.label}>Description</label>
            <textarea
              style={styles.textarea}
              placeholder="Describe your product..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {/* Main Image */}
            <div style={styles.uploadSection}>
              <label style={styles.label}>
                Main Product Image
              </label>

              <p style={styles.helper}>
                Choose the main photo displayed for your product.
              </p>

              <input
                style={styles.fileInput}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={(e) =>
                  setImage(e.target.files[0] || null)
                }
              />

              {imagePreview && (
                <div style={styles.previewItem}>
                  <img
                    src={imagePreview}
                    alt="Main preview"
                    style={styles.previewImage}
                  />
                  <button
                    type="button"
                    style={styles.removeButton}
                    onClick={() => setImage(null)}
                  >
                    Remove new photo
                  </button>
                </div>
              )}

              {!imagePreview && editingId && (
                <p style={styles.helper}>
                  Leave empty to keep the current main photo.
                </p>
              )}
            </div>

            {/* Additional Gallery Images */}
            <div style={styles.uploadSection}>
              <label style={styles.label}>
                Additional Gallery Images
              </label>

              <p style={styles.helper}>
                Select up to 10 photos at once. Maximum 20 MB per photo.
              </p>

              <input
                style={styles.fileInput}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                multiple
                onChange={handleGalleryChange}
              />

              {galleryPreviews.length > 0 && (
                <>
                  <p style={styles.previewTitle}>
                    New photos — not saved yet
                  </p>

                  <div style={styles.galleryGrid}>
                    {galleryPreviews.map((preview, index) => (
                      <div key={`${preview}-${index}`} style={styles.previewItem}>
                        <img
                          src={preview}
                          alt={`New gallery ${index + 1}`}
                          style={styles.galleryImage}
                        />

                        <button
                          type="button"
                          style={styles.removeButton}
                          onClick={() => removeNewImage(index)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Saved gallery images */}
              {editingId && existingImages.length > 0 && (
                <>
                  <p style={styles.previewTitle}>
                    Saved gallery photos
                  </p>

                  <div style={styles.galleryGrid}>
                    {existingImages.map((item) => (
                      <div key={item.id} style={styles.previewItem}>
                        <img
                          src={`${IMAGE_BASE_URL}${item.image_path}`}
                          alt="Saved product gallery"
                          style={styles.galleryImage}
                        />

                        <button
                          type="button"
                          style={styles.removeButton}
                          disabled={deletingImageId === item.id}
                          onClick={() => deleteGalleryImage(item.id)}
                        >
                          {deletingImageId === item.id
                            ? "Deleting..."
                            : "Delete photo"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              style={styles.saveButton}
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                style={styles.cancelButton}
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}
          </form>

          {error && <p style={styles.error}>{error}</p>}
        </section>

        {/* Product List */}
        <section>
          <h2 style={styles.sectionTitle}>
            Your Products ({products.length})
          </h2>

          {products.length === 0 ? (
            <p>No products available.</p>
          ) : (
            <div style={styles.productGrid}>
              {products.map((product) => (
                <div key={product.id} style={styles.productCard}>
                  {product.image ? (
                    <img
                      src={`${IMAGE_BASE_URL}${product.image}`}
                      alt={product.name}
                      style={styles.productImage}
                    />
                  ) : (
                    <div style={styles.noImage}>No Image</div>
                  )}

                  <div style={styles.productInfo}>
                    <h3>{product.name}</h3>
                    <p>{product.category || "Uncategorized"}</p>
                    <h3>€{product.price}</h3>
                    <p>Stock: {product.stock}</p>
                    <p style={styles.photoCount}>
                      {(product.images || []).length} additional photos
                    </p>
                  </div>

                  <div style={styles.actions}>
                    <button
                      style={styles.editButton}
                      onClick={() => editProduct(product)}
                    >
                      Edit
                    </button>

                    <button
                      style={styles.deleteButton}
                      onClick={() => deleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

const styles = {
  page: {
    background: "#faf9f6",
    minHeight: "100vh",
    padding: "40px 20px",
    color: "#292929",
  },
  container: {
    maxWidth: "1100px",
    margin: "auto",
  },
  eyebrow: {
    color: "#99876e",
    letterSpacing: "2px",
    fontSize: "13px",
  },
  heading: {
    fontSize: "32px",
    marginBottom: "8px",
  },
  subtitle: {
    color: "#777",
    marginBottom: "30px",
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "18px",
    marginBottom: "30px",
  },
  statCard: {
    background: "#fff",
    padding: "22px",
    border: "1px solid #eee9e0",
    borderRadius: "12px",
  },
  section: {
    background: "#fff",
    padding: "25px",
    border: "1px solid #eee9e0",
    borderRadius: "12px",
    marginBottom: "40px",
  },
  sectionTitle: {
    fontSize: "22px",
    marginBottom: "20px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
  },
  input: {
    padding: "13px",
    border: "1px solid #e5e1d9",
    borderRadius: "6px",
    fontSize: "15px",
  },
  textarea: {
    padding: "13px",
    minHeight: "100px",
    border: "1px solid #e5e1d9",
    borderRadius: "6px",
    fontSize: "15px",
  },
  uploadSection: {
    marginTop: "12px",
    padding: "18px",
    background: "#faf9f6",
    border: "1px solid #eee9e0",
    borderRadius: "10px",
  },
  helper: {
    color: "#888",
    fontSize: "13px",
    margin: "6px 0 12px",
  },
  fileInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    background: "#fff",
    borderRadius: "6px",
    border: "1px solid #e5e1d9",
  },
  previewTitle: {
    fontSize: "14px",
    fontWeight: "600",
    marginTop: "20px",
    marginBottom: "12px",
  },
  galleryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
    gap: "14px",
    marginTop: "12px",
  },
  previewItem: {
    minWidth: 0,
  },
  previewImage: {
    width: "180px",
    maxWidth: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "8px",
    border: "1px solid #e5e1d9",
    display: "block",
    marginTop: "12px",
  },
  galleryImage: {
    width: "100%",
    height: "130px",
    objectFit: "cover",
    borderRadius: "8px",
    border: "1px solid #e5e1d9",
    display: "block",
  },
  removeButton: {
    width: "100%",
    marginTop: "7px",
    padding: "8px",
    background: "#f1e7e3",
    color: "#944b40",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "12px",
  },
  saveButton: {
    padding: "14px",
    background: "#292929",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "12px",
  },
  cancelButton: {
    padding: "12px",
    background: "#eee9e0",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  productGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px",
  },
  productCard: {
    background: "#fff",
    border: "1px solid #eee9e0",
    borderRadius: "12px",
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: "220px",
    objectFit: "cover",
  },
  noImage: {
    height: "220px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f0eee9",
    color: "#888",
  },
  productInfo: {
    padding: "15px",
  },
  photoCount: {
    color: "#99876e",
    fontSize: "13px",
  },
  actions: {
    display: "flex",
    gap: "10px",
    padding: "0 15px 15px",
  },
  editButton: {
    flex: 1,
    padding: "10px",
    background: "#e8e2d8",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  deleteButton: {
    flex: 1,
    padding: "10px",
    background: "#a34444",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  error: {
    color: "#a34444",
    marginTop: "15px",
  },
};

export default Admin;
