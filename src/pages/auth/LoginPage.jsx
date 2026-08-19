// src/pages/auth/LoginPage.jsx
import { useState } from "react";
import "./page-auth.css";
import axios from "axios";
import Swal from "sweetalert2";
import { AuthWrapper } from "./AuthWrapper";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      // --- LOGIN ---
      const response = await axios.post(`${API_BASE_URL}/login`, formData);

      const { token, data } = response.data;

      const { id, role_id, full_name, role_name } = data;

      localStorage.setItem("token", token);
      localStorage.setItem("id_user", id);
      localStorage.setItem("id_role", role_id);
      localStorage.setItem("nama_lengkap", full_name);
      localStorage.setItem("role", role_name);

      Swal.fire({
        title: "Login",
        text: `Login Berhasil, selamat datang ${full_name}`,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
        position: "center",
        timerProgressBar: true,
      }).then(() => {
        navigate(`/${role_id}/dashboard`);
      });
    } catch (error) {
      console.error("Error Login :", error);
      Swal.fire({
        title: "Login",
        text: `Login gagal, periksa kembali username dan password`,
        icon: "error",
        showConfirmButton: false,
        timer: 2000,
        position: "center",
        timerProgressBar: true,
      });
    }
  };

  return (
    <AuthWrapper>
      <form className="mb-3" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="username" className="form-label">
            Username
          </label>
          <input
            type="text"
            className="form-control"
            id="username"
            name="username"
            onChange={handleChange}
            placeholder="USERNAME"
            autoFocus
          />
        </div>

        <div className="mb-3 form-password-toggle">
          <div className="d-flex justify-content-between">
            <label className="form-label" htmlFor="password">
              Password
            </label>
          </div>
          <div className="input-group input-group-merge">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              className="form-control"
              name="password"
              placeholder="············"
              aria-describedby="password"
              onChange={handleChange}
            />
            <span
              className="input-group-text cursor-pointer"
              onClick={togglePasswordVisibility}
              style={{ userSelect: "none" }}
            >
              <i
                className={`icon-base bx ${
                  showPassword ? "bx-show" : "bx-hide"
                }`}
              ></i>
            </span>
          </div>
        </div>

        <div className="mt-5">
          <button className="btn btn-primary d-grid w-100" type="submit">
            Login
          </button>
        </div>
      </form>
    </AuthWrapper>
  );
};

export default LoginPage;
