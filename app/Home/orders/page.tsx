"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
interface Order {
  id: number;
  order_id: string;
  product_id: string;
  created_at: string;
  quantity: number;
  total: number;
  status: string;
}

interface Product {
  id: number;
  unique_id: string;
  name: string;
  description: string;
  category: string;
  image_url: string;
  price: string;
  stock: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    document.title = "Your Orders — BlackPearl";
  }, []);
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);

      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("Sign in to view your orders.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `http://localhost:5000/api/cart/orders?userId=${userId}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setOrders(data.orders || []);
        setError(null);
      } catch (err) {
        console.error("❌ Failed to fetch orders:", err);
        setError("We couldn't load your orders right now. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const showProduct = async (product_id: string) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/products/${product_id}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSelectedProduct(data.product[0]);

      setModalOpen(true);
    } catch (err) {
      console.error("❌ Failed to load product details:", err);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  const statusOptions = useMemo(
    () => [
      { label: "All", value: "all" },
      { label: "Active", value: "active" },
      { label: "Delivered", value: "delivered" },
    ],
    []
  );

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) =>
        statusFilter === "all" ? true : order.status === statusFilter
      )
      .filter((order) =>
        searchTerm.trim()
          ? order.order_id
              .toLowerCase()
              .includes(searchTerm.trim().toLowerCase())
          : true
      );
  }, [orders, searchTerm, statusFilter]);

  const orderMetrics = useMemo(() => {
    const totalOrders = orders.length;
    const totalSpent = orders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );
    const inProgress = orders.filter(
      (order) => order.status === "active"
    ).length;
    const completed = orders.filter(
      (order) => order.status === "delivered"
    ).length;

    return {
      totalOrders,
      totalSpent,
      inProgress,
      completed,
    };
  }, [orders]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value);

  const handleChangeStatus = async (newStatus: string, order_id: string) => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("Sign in to view your orders.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/cart/orders/status",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_id: order_id,
            userId: userId,
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update order status.");
        return;
      }

      alert("✅ Order status updated successfully!");
      // اختياري: تحدّث الحالة محليًا بدون إعادة تحميل الصفحة
      setOrders((prev) =>
        prev.map((o) =>
          o.order_id === order_id ? { ...o, status: newStatus } : o
        )
      );
    } catch (error) {
      console.error("❌ Error updating status:", error);
      alert("Something went wrong while updating order status.");
    }
  };

  const statusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border border-yellow-300";
      case "active":
        return "bg-blue-100 text-blue-800 border border-blue-300";
      case "delivered":
      case "completed":
        return "bg-green-100 text-green-800 border border-green-300";
      case "cancelled":
      case "cancele":
        return "bg-red-100 text-red-800 border border-red-300";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-300";
    }
  };

  return (
    <div className="text-black p-4 md:p-6 relative space-y-6">
      <header className="mb-6">
        <nav className="mb-6 text-sm">
          <Link href="/Home" className="text-blue-600 hover:underline">
            Home
          </Link>
          <span className="mx-2 text-gray-500">/</span>
          <span className="text-gray-700">Orders</span>
        </nav>

        <h1 className="text-2xl md:text-3xl font-bold">Orders</h1>
        <p className="text-gray-600">View your order history and status.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {orderMetrics.totalOrders}
          </p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Total Spent
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(orderMetrics.totalSpent)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            In Progress
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {orderMetrics.inProgress}
          </p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Completed
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {orderMetrics.completed}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setStatusFilter(option.value)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                statusFilter === option.value
                  ? "border-blue-500 bg-blue-50 text-blue-600"
                  : "border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:text-blue-500"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by order ID"
            className="w-full rounded-full border border-gray-200 bg-white py-2 pl-4 pr-10 text-sm text-gray-700 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm8 12.5-3.25-3.25"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </section>

      <section className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-gray-600">
                <th className="py-3 pl-4 pr-4">Order ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-left">Poduct Prev</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr
                    key={`skeleton-${index}`}
                    className="animate-pulse border-b last:border-0"
                  >
                    <td className="py-4 pl-4 pr-4">
                      <span className="block h-4 w-28 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="block h-4 w-20 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="block h-4 w-10 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="block h-4 w-16 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="block h-6 w-16 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="ml-auto block h-4 w-12 rounded bg-gray-100" />
                    </td>
                  </tr>
                ))
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    {error
                      ? error
                      : searchTerm || statusFilter !== "all"
                      ? "No orders match your filters right now."
                      : "You have no orders yet."}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b last:border-0 hover:bg-gray-50/60"
                  >
                    <td className="py-4 pl-4 pr-4 font-medium text-gray-900">
                      {order.order_id}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {order.quantity}
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-900">
                      {formatCurrency(Number(order.total))}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium capitalize ${statusBadgeClass(
                          order.status
                        )}`}
                      >
                        <span className="text-lg">●</span>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => showProduct(order.product_id)}
                        className="rounded-full m-0.5 border border-blue-500 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 transition"
                      >
                        View Details
                      </button>
                    </td>
                    <td className="text-center px-4 py-3">
                      {order.status === "pending" ? (
                        <>
                          <button
                            onClick={() =>
                              handleChangeStatus("cancele", order.order_id)
                            }
                            className="rounded-full m-0.5 bg-red-500 text-white px-4 py-2 text-sm font-medium hover:bg-red-600 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() =>
                              handleChangeStatus("active", order.order_id)
                            }
                            className="rounded-full m-0.5 bg-blue-500 text-white px-4 py-2 text-sm font-medium hover:bg-blue-600 transition-colors"
                          >
                            Activate
                          </button>
                        </>
                      ) : order.status === "active" ? (
                        <button
                          onClick={() =>
                            handleChangeStatus("pending", order.order_id)
                          }
                          className="rounded-full m-0.5 bg-yellow-500 text-white px-4 py-2 text-sm font-medium hover:bg-yellow-600 transition-colors"
                        >
                          Set Pending
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 🔹 Product Modal */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
          <div className="bg-white p-6 rounded-lg w-[90%] md:w-[500px] relative shadow-xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-gray-500 hover:text-black text-xl"
            >
              ✕
            </button>

            <div className="flex flex-col items-center gap-4">
              <Image
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                height={200}
                width={200}
                className="w-48 h-48 object-contain rounded-lg"
              />

              <div className="text-center">
                <h2 className="text-2xl font-bold mb-1">
                  {selectedProduct.name}
                </h2>
                <p className="text-gray-500 text-sm mb-3">
                  Category:{" "}
                  <span className="font-medium">
                    {selectedProduct.category}
                  </span>
                </p>

                <p className="text-gray-700 mb-4 leading-relaxed text-sm">
                  {selectedProduct.description}
                </p>

                <p className="text-lg font-semibold text-blue-600">
                  {formatCurrency(Number(selectedProduct.price))}
                </p>

                <p
                  className={`text-sm mt-2 ${
                    selectedProduct.stock > 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedProduct.stock > 0
                    ? `In stock (${selectedProduct.stock} available)`
                    : "Out of stock"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
