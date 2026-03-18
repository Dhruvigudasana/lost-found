import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Register from "./Register";
import Login from "./Login";
import Found from "./Found";
import Lost from "./Lost";
import Profile from "./Profile";
import "./App.css";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AdminRoute from "./admin/AdminRoute";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <div>
      <header className="header-portal">
        <h1 className="portal-title">Lost & Found Portal</h1>
        <nav className="nav-pills">
          {!user ? (
            <>
              <NavLink to="/login" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Login
              </NavLink>
              <NavLink to="/register" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Register
              </NavLink>
              <NavLink to="/admin/login" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Admin
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/found" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Found
              </NavLink>
              <NavLink to="/lost" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Lost
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => `pill ${isActive ? "active-pill" : ""}`}>
                Profile
              </NavLink>
              <button className="pill pill-logout" onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={user ? <Navigate to="/found" replace /> : <Login setUser={setUser} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route path="/found" element={user ? <Found user={user} /> : <Navigate to="/login" replace />} />
        <Route path="/lost" element={user ? <Lost /> : <Navigate to="/login" replace />} />
        <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/login" replace />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
}

export default App;
