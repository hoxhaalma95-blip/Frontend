
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { STORAGE_URL } from '../config';
import { API_URL } from '../config';

function Order() {
  const location = useLocation();
  const navigate = useNavigate();

  const product = location.state?.product;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [pageType, setPageType] = useState("lined");
  const [journalColor, setJournalColor] = useState("purple");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!product) {
    return (
      <div className="checkout-empty">
        <h2>No product selected</h2>
        <p>Please choose a product from our collection first.</p>
        <button onClick={() => navigate("/")}>Back to Shop</button>
      </div>
    );
  }

  const stock = Number(product.stock) || 0;
  const price = Number(product.price) || 0;
  const total = price * Number(quantity);

  const isNotebook = /notebook|fletore/i.test(
    `${product.name || ""} ${product.category || ""}`
  );
  const isOffer = String(product.category || "")
  .toLowerCase()
  .includes("offer");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > stock
    ) {
      setError("Please enter a valid quantity.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          customer_name: customerName,
          phone,
          address,
          quantity: Number(quantity),
          page_type: isNotebook ? pageType : null,
          journal_color: isOffer ? journalColor : null,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit your order.");
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-success">
        <div className="success-icon">✓</div>
        <span>ORDER CONFIRMED</span>
        <h1>Thank you for your order!</h1>
        <p>
          Your order has been successfully submitted.
          We will contact you soon to confirm the details.
        </p>
        <button onClick={() => navigate("/")}>
          Continue Shopping →
        </button>
      </div>
    );
  }

  return (
    <main className="checkout-page">

      <div className="checkout-heading">
        <span>YOUR SHOPPING EXPERIENCE</span>
        <h1>Complete Your Order</h1>
        <p>Just a few details before your order is on its way.</p>
      </div>

      <div className="checkout-layout">

        {/* CUSTOMER FORM */}

        <section className="checkout-form-card">
          <div className="checkout-section-title">
            <span className="checkout-number">01</span>
            <div>
              <h2>Delivery Information</h2>
              <p>Tell us where to deliver your order.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="checkout-field">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>

            <div className="checkout-field">
              <label>Phone Number *</label>
              <input
                type="tel"
                placeholder="+383 4X XXX XXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="checkout-field">
              <label>Delivery Address *</label>
              <input
                type="text"
                placeholder="Street, city, apartment..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="checkout-field">
              <label>Quantity</label>

              <div className="quantity-control">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, Number(quantity) - 1))}
                  disabled={Number(quantity) <= 1}
                >
                  −
                </button>

                <input
                  type="number"
                  min="1"
                  max={stock}
                  value={quantity}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "") {
                      setQuantity("");
                    } else {
                      setQuantity(Math.min(stock, Math.max(1, Number(value))));
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(stock, Number(quantity) + 1))}
                  disabled={Number(quantity) >= stock}
                >
                  +
                </button>
              </div>

              <small>{stock} items available</small>
            </div>

            {/* NOTEBOOK PAGE STYLE */}

            {isNotebook && (
              <div className="checkout-field">
                <label>Choose Your Page Style *</label>

<div className="page-type-options">
  <button
    type="button"
    className={`page-type-option ${pageType === "lined" ? "active" : ""}`}
    onClick={() => setPageType("lined")}
    aria-pressed={pageType === "lined"}
  >
    <span className="page-type-preview lined-preview"></span>
    <strong>Lined</strong>
    <small>Me vija</small>
  </button>

  <button
    type="button"
    className={`page-type-option ${pageType === "dotted" ? "active" : ""}`}
    onClick={() => setPageType("dotted")}
    aria-pressed={pageType === "dotted"}
  >
    <span className="page-type-preview dotted-preview"></span>
    <strong>Dotted</strong>
    <small>Me pika</small>
  </button>

  <button
    type="button"
    className={`page-type-option ${pageType === "sketch" ? "active" : ""}`}
    onClick={() => setPageType("sketch")}
    aria-pressed={pageType === "sketch"}
  >
    <span className="page-type-preview sketch-preview"></span>
    <strong>Sketch</strong>
    <small>E zbrazët</small>
  </button>
</div>

              </div>
            )}

            <div className="checkout-field">
              <label>Additional Notes</label>
              <textarea
                placeholder="Any special delivery instructions?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="4"
              />
            </div>

            {error && (
              <div className="checkout-error">{error}</div>
            )}

            <button
              type="submit"
              className="checkout-submit"
              disabled={loading || stock < 1}
            >
              {loading ? "Submitting..." : "Confirm Your Order →"}
            </button>

            <p className="checkout-secure">
              ♡ Thank you for supporting handmade products.
            </p>

          </form>
        </section>
        {/* OFFER JOURNAL COLOR */}

{isOffer && (
  <div className="checkout-field">
    <label>Choose Your Journal Color *</label>

    <div className="page-type-options">
      <button
        type="button"
        className={`page-type-option ${journalColor === "purple" ? "active" : ""}`}
        onClick={() => setJournalColor("purple")}
        aria-pressed={journalColor === "purple"}
      >
        <span className="journal-color-preview purple-preview"></span>
        <strong>Purple</strong>
        <small>Vjollcë</small>
      </button>

      <button
        type="button"
        className={`page-type-option ${journalColor === "black" ? "active" : ""}`}
        onClick={() => setJournalColor("black")}
        aria-pressed={journalColor === "black"}
      >
        <span className="journal-color-preview black-preview"></span>
        <strong>Black</strong>
        <small>E zezë</small>
      </button>
    </div>
  </div>
)}

        {/* ORDER SUMMARY */}

        <aside className="checkout-summary">

          <span className="summary-label">YOUR SELECTION</span>
          <h2>Order Summary</h2>

          <div className="summary-product-image">
            {product.image ? (
             
             
                <img src={`${STORAGE_URL}/${product.image}`} alt={product.name} />
                
            ) : (
              <span>No image available</span>
            )}
          </div>

          <span className="summary-category">
            {product.category || "HANDMADE COLLECTION"}
          </span>

          <h3>{product.name}</h3>

          <p className="summary-description">
            {product.description}
          </p>

          <div className="summary-divider" />

          <div className="summary-row">
            <span>Price per item</span>
            <span>€{price.toFixed(2)}</span>
          </div>

          <div className="summary-row">
            <span>Quantity</span>
            <span>{quantity || 0}</span>
          </div>

          {isNotebook && (
            <div className="summary-row">
              <span>Page style</span>
              <span>
            {isNotebook && (
  <div className="summary-row">
    <span>Page style</span>
    <span>
      {{
        lined: "Lined – Me vija",
        dotted: "Dotted – Me pika",
        sketch: "Sketch – E zbrazët",
      }[pageType]}
    </span>
  </div>
)}

{isOffer && (
  <div className="summary-row">
    <span>Journal color</span>
    <span>
      {journalColor === "purple"
        ? "Purple – Vjollcë"
        : "Black – E zezë"}
    </span>
  </div>
)}          </span>
            </div>
          )}

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Total</span>
            <strong>€{total.toFixed(2)}</strong>
          </div>

          <div className="summary-note">
            <span>♡</span>
            <p>Every piece is prepared with care and attention to detail.</p>
          </div>

        </aside>

      </div>
    </main>
  );
}

export default Order;
