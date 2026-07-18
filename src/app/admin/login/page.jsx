"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import authServices from "@/services/authServices";
import { useAuth } from "@/components/context/AuthContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginSuccess } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Vui lòng nhập email";
    if (!formData.password) newErrors.password = "Vui lòng nhập mật khẩu";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await authServices.loginAdmin(formData);
      const { access_token, data: user } = result;

      // Backend (loginAdmin) đã tự chặn role !== 'admin' và trả 403,
      // nên tới được đây nghĩa là chắc chắn đã là admin — không cần check lại.
      loginSuccess(access_token, user);
      router.push("/admin");
    } catch (error) {
      // Nếu user thường đăng nhập ở đây, backend trả 403 "Access denied. Admin only."
      const serverMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Email hoặc mật khẩu không đúng";
      setErrors((prev) => ({ ...prev, general: serverMessage }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Đăng nhập quản trị</h2>
        <p className="sub-title">Chỉ dành cho quản trị viên</p>

        {errors.general && <p className="error-message">{errors.general}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="admin@gmail.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <small className="error-text">{errors.email}</small>
            )}
          </div>

          <div className="password-box">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Nhập mật khẩu"
              value={formData.password}
              onChange={handleChange}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>
          {errors.password && (
            <small className="error-text">{errors.password}</small>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
      </div>
    </div>
  );
}
