
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Shop from "./shop";
import Admin from "./pages/admin";
import Login from "./pages/Login";
import Order from "./pages/Order";
import ManageOrders from "./pages/ManageOrders";
import { API_URL } from '../config';

import "./App.css";

// Protect admin pages
function ProtectedRoute({ children, isAdmin }) {
  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Logout button
function LogoutButton({ onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const token = localStorage.getItem("adminToken");

    try {
      await fetch(`${API_URL}/api/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      onLogout();
      navigate("/login");
    }
  };

  return (
    <button onClick={handleLogout}>
      Logout
    </button>
  );
}

function AppContent() {
  const [isAdmin, setIsAdmin] = useState(
    Boolean(localStorage.getItem("adminToken"))
  );

  return (
    <>
      <nav className="navigation">
        <h2>Atelier Note</h2>

        <div>
          <Link to="/">Shop</Link>
          {!isAdmin && <Link to="/login">Admin</Link>}

          {isAdmin && (
            <>
              <Link to="/admin">Dashboard</Link>
              <Link to="/admin/orders">Orders</Link>
              <LogoutButton onLogout={() => setIsAdmin(false)} />
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Shop />} />

        <Route
          path="/login"
          element={
            <Login onLogin={() => setIsAdmin(true)} />
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute isAdmin={isAdmin}>
              <Admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute isAdmin={isAdmin}>
              <ManageOrders />
            </ProtectedRoute>
          }
        />

        <Route path="/order" element={<Order />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
