"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import authServices from "@/services/authServices";

export default function RegisterForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    birthday: "",
    gender: 1, // 1 = Nam, 0 = Nữ (tinyint DB)
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleGenderChange = (e) => {
    setFormData((prev) => ({ ...prev, gender: Number(e.target.value) }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
      if (errors.image) setErrors((prev) => ({ ...prev, image: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Vui lòng nhập họ và tên";
    if (!formData.username.trim())
      newErrors.username = "Vui lòng nhập username";
    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }
    if (!formData.password) {
      newErrors.password = "Vui lòng nhập mật khẩu";
    } else if (formData.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu không khớp";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    if (!validate()) return;

    setLoading(true);
    try {
      const {
        name,
        username,
        email,
        password,
        phone,
        address,
        birthday,
        gender,
        image,
      } = formData;
      await authServices.register({
        name,
        username,
        email,
        password,
        phone,
        address,
        birthday,
        gender,
        image,
      });

      setSuccessMessage(
        "Đăng ký thành công! Đang chuyển sang trang đăng nhập...",
      );
      setFormData({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        address: "",
        birthday: "",
        gender: 1,
        image: null,
      });
      setErrors({});
      setImagePreview(null);
      setTimeout(() => router.push("/login"), 1200);
    } catch (error) {
      // Laravel trả lỗi validate dạng { message, errors: { field: [msg1, msg2] } }
      const backendErrors = error?.response?.data?.errors;
      if (backendErrors) {
        const mappedErrors = {};
        Object.keys(backendErrors).forEach((field) => {
          mappedErrors[field] = Array.isArray(backendErrors[field])
            ? backendErrors[field][0]
            : backendErrors[field];
        });
        setErrors((prev) => ({ ...prev, ...mappedErrors }));
      } else {
        const serverMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Đăng ký thất bại. Vui lòng thử lại.";
        setErrors((prev) => ({ ...prev, general: serverMessage }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rf-wrapper">
      <div className="rf-card">
        <h2 className="rf-title">Đăng ký thành viên</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="rf-grid">
            {successMessage && (
              <div className="rf-alert success">{successMessage}</div>
            )}
            {errors.general && (
              <div className="rf-alert danger">{errors.general}</div>
            )}

            {/* name */}
            <div className="rf-field">
              <label htmlFor="name">Họ và tên</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Họ và tên"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "error" : ""}
              />
              {errors.name && <small>{errors.name}</small>}
            </div>

            {/* username */}
            <div className="rf-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                className={errors.username ? "error" : ""}
              />
              {errors.username && <small>{errors.username}</small>}
            </div>

            {/* email */}
            <div className="rf-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "error" : ""}
              />
              {errors.email && <small>{errors.email}</small>}
            </div>

            {/* password */}
            <div className="rf-field">
              <label htmlFor="password">Mật khẩu</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Mật khẩu"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? "error" : ""}
              />
              {errors.password && <small>{errors.password}</small>}
            </div>

            {/* phone */}
            <div className="rf-field">
              <label htmlFor="phone">Số điện thoại</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Số điện thoại"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? "error" : ""}
              />
              {errors.phone && <small>{errors.phone}</small>}
            </div>

            {/* confirmPassword */}
            <div className="rf-field">
              <label htmlFor="confirmPassword">Xác nhận mật khẩu</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Xác nhận mật khẩu"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? "error" : ""}
              />
              {errors.confirmPassword && (
                <small>{errors.confirmPassword}</small>
              )}
            </div>

            {/* birthday */}
            <div className="rf-field">
              <label htmlFor="birthday">Ngày sinh</label>
              <input
                id="birthday"
                name="birthday"
                type="date"
                value={formData.birthday}
                onChange={handleChange}
                className={errors.birthday ? "error" : ""}
              />
              {errors.birthday && <small>{errors.birthday}</small>}
            </div>

            {/* address */}
            <div className="rf-field">
              <label htmlFor="address">Địa chỉ</label>
              <input
                id="address"
                name="address"
                type="text"
                placeholder="Địa chỉ"
                value={formData.address}
                onChange={handleChange}
                className={errors.address ? "error" : ""}
              />
              {errors.address && <small>{errors.address}</small>}
            </div>

            {/* gender — tinyint: 1=Nam, 0=Nữ */}
            <div className="rf-field">
              <label>Giới tính</label>
              <div className="rf-gender">
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value={1}
                    checked={formData.gender === 1}
                    onChange={handleGenderChange}
                  />
                  Nam
                </label>
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value={0}
                    checked={formData.gender === 0}
                    onChange={handleGenderChange}
                  />
                  Nữ
                </label>
              </div>
            </div>

            {/* image */}
            <div className="rf-field">
              <label>Ảnh đại diện</label>
              <label className="rf-file-label">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <span className="rf-file-btn">Chọn ảnh</span>
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="rf-img-preview"
                  />
                ) : (
                  <span className="rf-file-name">Chưa chọn file</span>
                )}
              </label>
              {errors.image && <small>{errors.image}</small>}
            </div>

            {/* submit */}
            <div className="rf-submit">
              <button type="submit" className="rf-btn" disabled={loading}>
                {loading ? "Đang đăng ký..." : "Đăng ký"}
              </button>
            </div>

            <div className="rf-login-link">
              Đã có tài khoản? <a href="/login">Đăng nhập ngay</a>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
