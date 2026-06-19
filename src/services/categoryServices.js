const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const categoryServices = {
  getAll: async () => {
    const res = await fetch(`${BASE_URL}/categories`);
    if (!res.ok) throw new Error(`Lỗi: ${res.status}`);
    return res.json();
  },

  create: async (data) => {
    const res = await fetch(`${BASE_URL}/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Lỗi: ${res.status}`);
    return res.json();
  },

  update: async (id, data) => {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Lỗi: ${res.status}`);
    return res.json();
  },

  delete: async (id) => {
    const res = await fetch(`${BASE_URL}/categories/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error(`Lỗi: ${res.status}`);
    return res.json();
  },
};

export default categoryServices;
