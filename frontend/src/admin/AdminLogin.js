import React, { useState } from "react";
import API from "../services/api";
import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const loginHandler = async () => {
    try {
      const res = await API.post("/admin/login", {
        email,
        password,
      });

      localStorage.setItem("adminToken", res.data.token);
      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError("Invalid admin credentials");
    }
  };

  return (
    <div className="admin-login-page">
      <div className="bg-image left"></div>
      <div className="bg-image right"></div>

      <div className="admin-login-container">
        <h2>Admin Login</h2>

        {error && <p className="admin-error">{error}</p>}

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={loginHandler}>Login</button>
      </div>
    </div>
  );
}

export default AdminLogin;
