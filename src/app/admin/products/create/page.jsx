"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

function slugify(text) {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AdminProductCreatePage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    category_id: "",
    brand_id: "",
    price: "",
    sale_price: "",
    quantity: "",
    description: "",
    is_sale: false,
    status: 1,
    image: null,
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/activeCategories`)
      .then((res) => res.json())
      .then((data) => setCategories(data?.data || data || []))
      .catch(() => setCategories([]));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/activeBrands`)
      .then((res) => res.json())
      .then((data) => setBrands(data?.data || data || []))
      .catch(() => setBrands([]));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "name" && !slugTouched) {
      setFormData((prev) => ({ ...prev, slug: slugify(value) }));
    }
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    setFormData((prev) => ({ ...prev, slug: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Vui lòng nhập tên sản phẩm";
    if (!formData.slug.trim()) newErrors.slug = "Vui lòng nhập slug";
    if (!formData.category_id) newErrors.category_id = "Vui lòng chọn danh mục";
    if (!formData.brand_id) newErrors.brand_id = "Vui lòng chọn thương hiệu";
    if (!formData.price) newErrors.price = "Vui lòng nhập giá";
    if (!formData.quantity) newErrors.quantity = "Vui lòng nhập số lượng";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("product_name", formData.name); // đổi name -> product_name
      fd.append("slug", formData.slug);
      fd.append("cat_id", formData.category_id); // đổi category_id -> cat_id
      fd.append("brand_id", formData.brand_id);
      fd.append("price", formData.price);
      if (formData.sale_price) fd.append("sale_price", formData.sale_price);
      fd.append("qty", formData.quantity);
      fd.append("description", formData.description);
      fd.append("is_sale", formData.is_sale ? 1 : 0);
      fd.append("status", formData.status);
      if (formData.image) fd.append("image", formData.image);

      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json", //
        },
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        if (data?.errors) {
          const mapped = {};
          Object.keys(data.errors).forEach((field) => {
            mapped[field] = Array.isArray(data.errors[field])
              ? data.errors[field][0]
              : data.errors[field];
          });
          setErrors((prev) => ({ ...prev, ...mapped }));
        } else {
          setErrors((prev) => ({
            ...prev,
            general: data?.message || "Thêm sản phẩm thất bại.",
          }));
        }
        return;
      }

      alert("Đã thêm sản phẩm!");
      router.push("/admin/products");
    } catch (err) {
      setErrors((prev) => ({ ...prev, general: err.message }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ margin: 0 }}>➕ Thêm sản phẩm mới</h2>
        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#888" }}>
          Nhập đầy đủ thông tin sản phẩm bên dưới
        </p>
      </div>

      {errors.general && (
        <div
          style={{
            padding: "10px 14px",
            marginBottom: "16px",
            backgroundColor: "#fdecea",
            color: "#D10024",
            border: "1px solid #f5c6c6",
            borderRadius: "8px",
            fontSize: "14px",
          }}
        >
          {errors.general}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: "#fff",
          border: "1px solid #eee",
          borderRadius: "10px",
          padding: "24px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "18px",
          }}
        >
          <Field label="Tên sản phẩm" error={errors.name}>
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              style={inputStyle(errors.name)}
            />
          </Field>

          <Field label="Slug" error={errors.slug}>
            <input
              name="slug"
              type="text"
              value={formData.slug}
              onChange={handleSlugChange}
              style={inputStyle(errors.slug)}
            />
          </Field>

          <Field label="Danh mục" error={errors.category_id}>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              style={inputStyle(errors.category_id)}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Thương hiệu" error={errors.brand_id}>
            <select
              name="brand_id"
              value={formData.brand_id}
              onChange={handleChange}
              style={inputStyle(errors.brand_id)}
            >
              <option value="">-- Chọn thương hiệu --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Giá" error={errors.price}>
            <input
              name="price"
              type="number"
              min="0"
              value={formData.price}
              onChange={handleChange}
              style={inputStyle(errors.price)}
            />
          </Field>

          <Field label="Giá sale">
            <input
              name="sale_price"
              type="number"
              min="0"
              value={formData.sale_price}
              onChange={handleChange}
              disabled={!formData.is_sale}
              style={inputStyle(false, !formData.is_sale)}
            />
          </Field>

          <Field label="Số lượng" error={errors.quantity}>
            <input
              name="quantity"
              type="number"
              min="0"
              value={formData.quantity}
              onChange={handleChange}
              style={inputStyle(errors.quantity)}
            />
          </Field>

          <Field label="Trạng thái">
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              style={inputStyle(false)}
            >
              <option value={1}>Hoạt động</option>
              <option value={0}>Ẩn</option>
            </select>
          </Field>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              id="is_sale"
              name="is_sale"
              checked={formData.is_sale}
              onChange={handleChange}
            />
            <label htmlFor="is_sale" style={{ fontSize: "14px" }}>
              Đang sale
            </label>
          </div>

          <div />

          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Mô tả">
              <textarea
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                style={{ ...inputStyle(false), resize: "vertical" }}
              />
            </Field>
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Ảnh sản phẩm">
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="preview"
                  style={{
                    marginTop: "10px",
                    width: "90px",
                    height: "90px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #eee",
                  }}
                />
              )}
            </Field>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
          <button type="submit" disabled={saving} style={saveBtnStyle}>
            {saving ? "Đang lưu..." : "Lưu sản phẩm"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            style={cancelBtnStyle}
          >
            Huỷ
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label
        style={{
          display: "block",
          marginBottom: "6px",
          fontSize: "13px",
          fontWeight: "600",
          color: "#333",
        }}
      >
        {label}
      </label>
      {children}
      {error && (
        <small style={{ color: "#D10024", fontSize: "12px" }}>{error}</small>
      )}
    </div>
  );
}

const inputStyle = (hasError, disabled) => ({
  width: "100%",
  padding: "10px 12px",
  fontSize: "14px",
  border: hasError ? "1px solid #D10024" : "1px solid #ddd",
  borderRadius: "6px",
  backgroundColor: disabled ? "#f5f5f5" : "#fff",
  outline: "none",
});

const saveBtnStyle = {
  padding: "10px 24px",
  backgroundColor: "#28a745",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
};

const cancelBtnStyle = {
  padding: "10px 24px",
  backgroundColor: "#f1f1f1",
  color: "#333",
  border: "1px solid #ddd",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
};
