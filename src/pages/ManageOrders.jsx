
import { useEffect, useMemo, useState } from "react";
import { API_URL } from '../config';



function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    try {
      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await fetch(`${API_URL}/api/orders`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Nuk u mundësua ngarkimi i porosive.");
      }

      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      const token = localStorage.getItem("adminToken");

      const response = await fetch(`${API_URL}/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Ndodhi një gabim.");
      }

      await loadOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    accepted: orders.filter((o) => o.status === "accepted").length,
    rejected: orders.filter((o) => o.status === "rejected").length,
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        filter === "all" || order.status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        String(order.id).includes(searchText) ||
        (order.customer_name || "").toLowerCase().includes(searchText) ||
        (order.phone || "").toLowerCase().includes(searchText) ||
        (order.product?.name || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const getStatusLabel = (status) => {
    if (status === "accepted") return "Accepted";
    if (status === "rejected") return "Rejected";
    return "Pending";
  };

  const getPageTypeLabel = (type) => {
    const labels = {
      lined: "Lined – Me vija",
      dotted: "Dotted – Me pika",
      sketch: "Sketch – E zbrazët",
    };

    return labels[type] || type;
  };

  const getJournalColorLabel = (color) => {
    const labels = {
      purple: "Purple – Vjollcë",
      black: "Black – E zezë",
    };

    return labels[color] || color;
  };

  if (loading) {
    return <div className="orders-message">Loading orders...</div>;
  }

  return (
    <main className="orders-page">

      <div className="orders-heading">
        <div>
          <span className="orders-eyebrow">YOUR BUSINESS</span>
          <h1>Order Management</h1>
          <p>Manage and keep track of your customer orders.</p>
        </div>

        <button className="refresh-btn" onClick={loadOrders}>
          ↻ Refresh Orders
        </button>
      </div>

      {error && <div className="orders-error">{error}</div>}

      {/* STATISTICS */}

      <section className="orders-stats">
        <div className="stat-card">
          <span>Total Orders</span>
          <h2>{counts.all}</h2>
          <small>All customer orders</small>
        </div>

        <div className="stat-card pending-stat">
          <span>Pending</span>
          <h2>{counts.pending}</h2>
          <small>Waiting for approval</small>
        </div>

        <div className="stat-card accepted-stat">
          <span>Accepted</span>
          <h2>{counts.accepted}</h2>
          <small>Approved orders</small>
        </div>

        <div className="stat-card rejected-stat">
          <span>Rejected</span>
          <h2>{counts.rejected}</h2>
          <small>Declined orders</small>
        </div>
      </section>

      {/* SEARCH AND FILTER */}

      <section className="orders-toolbar">
        <div>
          <h2>Customer Orders</h2>
          <p>View and manage all incoming orders.</p>
        </div>

        <input
          type="text"
          className="orders-search"
          placeholder="Search customer, phone, product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <div className="orders-filters">
        {[
          { value: "all", label: "All Orders" },
          { value: "pending", label: "Pending" },
          { value: "accepted", label: "Accepted" },
          { value: "rejected", label: "Rejected" },
        ].map((item) => (
          <button
            key={item.value}
            className={`filter-btn ${filter === item.value ? "active" : ""}`}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
            <span>{counts[item.value]}</span>
          </button>
        ))}
      </div>

      {/* ORDERS GRID */}

      {filteredOrders.length === 0 ? (
        <div className="orders-empty">
          <div className="empty-icon">♡</div>
          <h3>No orders found</h3>
          <p>Try changing your search or filter.</p>
        </div>
      ) : (
        <section className="orders-grid">
          {filteredOrders.map((order) => (
            <article className="order-card" key={order.id}>

              <div className="order-card-top">
                <span className="order-number">
                  ORDER #{order.id}
                </span>

                <span className={`status-badge ${order.status}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>

              <div className="order-product">
                <div className="order-product-image">
                  {order.product?.image ? (
                    <img
                      src={`${API_URL}/storage/${order.product.image}`}
                      alt={order.product?.name || "Product"}
                    />
                  ) : (
                    <span>♡</span>
                  )}
                </div>

                <div className="order-product-info">
                  <small>PRODUCT</small>
                  <h3>{order.product?.name || "Product unavailable"}</h3>
                  <p>Quantity: {order.quantity}</p>
                </div>
              </div>

              <div className="order-divider" />

              {/* CUSTOMER DETAILS */}

              <div className="customer-details">
                <h4>Customer Details</h4>

                <p><span>Customer</span>{order.customer_name}</p>
                <p><span>Phone</span>{order.phone}</p>
                <p><span>Address</span>{order.address}</p>

                {/* NOTEBOOK PAGE STYLE */}

                {order.page_type && (
                  <p>
                    <span>Page Style</span>
                    {getPageTypeLabel(order.page_type)}
                  </p>
                )}

                {/* OFFER JOURNAL COLOR */}

                {order.journal_color && (
                  <p>
                    <span>Journal Color</span>
                    {getJournalColorLabel(order.journal_color)}
                  </p>
                )}

                {order.notes && (
                  <p className="order-notes">
                    <span>Note</span>{order.notes}
                  </p>
                )}
              </div>

              <div className="order-card-bottom">
                <div>
                  <small>TOTAL PRICE</small>
                  <h2>€{Number(order.total_price).toFixed(2)}</h2>
                </div>

                {order.status === "pending" && (
                  <div className="order-actions">
                    <button
                      className="accept-btn"
                      disabled={updatingId === order.id}
                      onClick={() => updateStatus(order.id, "accepted")}
                    >
                      {updatingId === order.id ? "..." : "✓ Accept"}
                    </button>

                    <button
                      className="reject-btn"
                      disabled={updatingId === order.id}
                      onClick={() => updateStatus(order.id, "rejected")}
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}
              </div>

            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default ManageOrders;
  