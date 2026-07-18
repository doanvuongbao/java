const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

function getAuthHeaders() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}

async function parseErrorMessage(res) {
  try {
    const json = await res.json();
    // Backend đôi khi trả cả "message" (chung chung) lẫn "error" (chi tiết thật,
    // ví dụ nội dung exception PHP) -> ưu tiên gộp cả hai để dễ debug.
    if (json.message && json.error) return `${json.message} (${json.error})`;
    return json.message || json.error || `Lỗi: ${res.status}`;
  } catch {
    return `Lỗi: ${res.status}`;
  }
}

const categoryServices = {
  // GET /categories - route công khai, không cần token
  index: async () => {
    const res = await fetch(`${BASE_URL}/categories`);
    if (!res.ok) throw new Error(await parseErrorMessage(res));
    return res.json();
  },

  // POST /categories - cần đăng nhập admin (auth:sanctum)
  create: async (data) => {
    const res = await fetch(`${BASE_URL}/categories`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const message = await parseErrorMessage(res);
      const error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return res.json();
  },

  // PUT /categories/{id} - cần đăng nhập admin (auth:sanctum)
  update: async (id, data) => {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const message = await parseErrorMessage(res);
      const error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return res.json();
  },

  // DELETE /categories/{id} - soft delete, cần đăng nhập admin (auth:sanctum)
  delete: async (id) => {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const message = await parseErrorMessage(res);
      const error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return res.json();
  },
};

export default categoryServices;
