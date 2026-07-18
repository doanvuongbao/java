const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  TIMEOUT: 10000,
};

export default API_CONFIG;
// export const API_CONFIG = {
//     BASE_URL: 'http://localhost:1337/api',
//     TIMEOUT: 5000,
//     HEADERS: {
//         'Content-Type': 'application/json',
//         'Accept': 'application/json'
//     }
// };
