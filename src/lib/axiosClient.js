import axios from "axios";
import API_CONFIG from "@/config/api";

// 1. Tạo một instance của axios với cấu hình cơ bản từ file api.js
const axiosClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// 2. Sử dụng Interceptor để xử lý dữ liệu trước khi trả về cho Controller
axiosClient.interceptors.response.use(
  (response) => {
    // Nếu gọi API thành công, tự động bóc tách trả về luôn cục data mong muốn
    return response.data;
  },
  (error) => {
    // Nếu API bị lỗi (404, 500, lỗi mạng...), nó sẽ nhảy vào đây để log ra console
    console.error(
      "🔴 API Error:",
      error.response ? error.response.data : error.message,
    );
    return Promise.reject(error);
  },
);

export default axiosClient;
