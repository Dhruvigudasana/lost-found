import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./admin/AdminLogin.css";

function Login({ setUser }) {
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!enrollment || !password) {
      toast.warning("Enter enrollment and password", { autoClose: 1800 });
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        enrollment,
        password,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (setUser) setUser(res.data.user);
      toast.success("Logged in successfully", { autoClose: 1000 });
      setTimeout(() => navigate("/found"), 900);
    } catch (err) {
      const msg = err.response?.data?.msg || "Login failed";
      toast.error(msg, { autoClose: 1800 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="bg-image left"></div>
      <div className="bg-image right"></div>

      <form className="admin-login-container" onSubmit={onSubmit}>
        <h2>Student Login</h2>

        <input
          type="text"
          placeholder="Enrollment"
          value={enrollment}
          onChange={(e) => setEnrollment(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="admin-login-row">
          <p className="admin-register-text">
            New here?
            <Link to="/register">Create an account</Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default Login;
