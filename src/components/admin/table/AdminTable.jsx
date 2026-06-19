// src/components/admin/AdminTable.jsx
import Table from "../common/Table"; // Import từ folder common của bạn

export default function AdminTable({ products }) {
  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Tên sản phẩm", accessor: "name" },
    { header: "Danh mục", accessor: "category" },
    {
      header: "Giá bán",
      accessor: "price",
      render: (val) => `${val.toLocaleString("vi-VN")} đ`,
    },
    {
      header: "Hành động",
      accessor: "actions",
      render: (_, item) => (
        <div className="flex space-x-2">
          <button
            className="bg-indigo-500 text-white px-3 py-1 rounded text-xs font-medium hover:bg-indigo-600 transition"
            onClick={() => alert(`Sửa sản phẩm: ${item.name}`)}
          >
            Sửa
          </button>
          <button
            className="bg-red-500 text-white px-3 py-1 rounded text-xs font-medium hover:bg-red-600 transition"
            onClick={() => alert(`Xóa sản phẩm ID: ${item.id}`)}
          >
            Xóa
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden p-4 border">
      <Table columns={columns} data={products} />
    </div>
  );
}
