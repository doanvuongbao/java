import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { Accept: "application/json" },
});

const AuthServices = {
  register: async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        formData.append(key, value);
      }
    });

    const response = await api.post("/auth/local/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  login: async (data) => {
    const response = await api.post("/auth/local", data, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  },
  loginAdmin: async (data) => {
    const response = await api.post("/admin/login", data, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  },

  logout: async () => {
    const token = localStorage.getItem("token");
    const response = await api.post(
      "/auth/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  },

  /**
   * Lấy thông tin user hiện tại
   */
  getMe: async () => {
    const token = localStorage.getItem("token");
    const response = await api.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  /**
   * Cập nhật thông tin cá nhân
   * Dùng FormData vì có upload ảnh; Laravel cần _method=PUT khi gửi multipart
   */
  updateMe: async (data) => {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("_method", "PUT");
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        formData.append(key, value);
      }
    });

    const response = await api.post("/auth/me", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

export default AuthServices;
