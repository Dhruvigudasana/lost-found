import React, { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    enrollment: "",
    email: "",
    department: "",
    branch: "",
    password: "",
  });

  const toastRef = useRef(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    toastRef.current = false;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        form
      );

      toast.success(res.data.msg || "Registration successful!", {
        position: "top-center",
        autoClose: 2000,
      });

      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const msg =
        err.response?.data?.msg || "Registration failed: " + err.message;

      toast.error(msg, {
        position: "top-center",
        autoClose: 2500,
      });
    }
  };

  return (
    <div className="register-page">
      <div className="bg-image left"></div>
      <div className="bg-image right"></div>

      <div className="register-container">
        <h2>Register</h2>
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            placeholder="Enrollment"
            name="enrollment"
            value={form.enrollment}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            placeholder="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            placeholder="Department"
            name="department"
            value={form.department}
            onChange={handleChange}
            required
          />

          <input
            placeholder="Branch"
            name="branch"
            value={form.branch}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button type="submit">Register</button>
        </form>
      </div>
    </div>
  );
}

export default Register;
