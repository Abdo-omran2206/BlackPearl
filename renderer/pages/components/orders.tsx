"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { toast } from "react-toastify";

// ------------------- Constants -------------------
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ------------------- Interfaces -------------------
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

// ------------------- Component -------------------
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // ------------------- Fetch Orders -------------------
  useEffect(() => {
    const fetchOrders = async () => {
      const userId = localStorage.getItem("userId");

      // if (!userId) {
      //   setError("Please sign in to access the admin panel.");
      //   setLoading(false);
      //   return;
      // }

      try {
        const res = await fetch(`${API_URL}/api/admin/orders`, {
          headers: {
            Authorization: `Bearer ${userId}`, // Better to use actual JWT token
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(data.orders || []);
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch orders";
        console.error("❌ Failed to fetch orders:", err);
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // ------------------- Show Product Modal -------------------
  const showProduct = useCallback(async (product_id: string) => {
    try {
      const res = await fetch(`${API_URL}/api/products/${product_id}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load product");
      }

      setSelectedProduct(data.product[0]);
      setModalOpen(true);
    } catch (err) {
      console.error("❌ Failed to load product details:", err);
      toast.error("Failed to load product details");
    }
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setSelectedProduct(null);
  }, []);

  // ------------------- Mark Order Delivered -------------------
  const markDelivered = useCallback(async (order_id: string) => {
    setUpdatingOrderId(order_id);

    try {
      const res = await fetch(`${API_URL}/api/admin/orders/deliver`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ order_id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update order.");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.order_id === order_id
            ? { ...order, status: "delivered" }
            : order
        )
      );

      toast.success("✅ Order marked as delivered!");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update order";
      console.error("❌ Failed to update order:", err);
      toast.error(errorMessage);
    } finally {
      setUpdatingOrderId(null);
    }
  }, []);

  // ------------------- Filtered Orders -------------------
  const filteredOrders = orders.filter(
    (order) =>
      order.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ------------------- Order Statistics -------------------
  const orderStats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    active: orders.filter((o) => o.status === "active").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length, // fixed typo
    totalRevenue: orders.reduce(
      (sum, o) => sum + (o.status === "delivered" ? Number(o.total) : 0),
      0
    ),
  };

  // ------------------- Status Badge -------------------
  const statusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "active":
        return "bg-blue-100 text-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "cancele":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // ------------------- Format Currency -------------------
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value);

  // ------------------- Loading State -------------------
  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        <p className="mt-4 text-gray-600">Loading orders...</p>
      </div>
    );
  }

  // ------------------- Error State -------------------
  if (error && orders.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="mx-auto max-w-md rounded-lg bg-red-50 p-6">
          <svg
            className="mx-auto h-12 w-12 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            Failed to Load Orders
          </h3>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ------------------- Main UI -------------------
  return (
    <div className="text-black p-4 md:p-6 space-y-6">
      {/* Header */}
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="mt-1 text-gray-600">
          Manage and track all customer orders
        </p>
      </header>

      {/* Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {orderStats.total}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Pending
          </p>
          <p className="mt-2 text-2xl font-bold text-yellow-600">
            {orderStats.pending}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Active
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {orderStats.active}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Delivered
          </p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {orderStats.delivered}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Cancelled
          </p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {orderStats.cancelled}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Total Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {formatCurrency(orderStats.totalRevenue)}
          </p>
        </div>
      </section>

      {/* Search Bar */}
      <div className="flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <input
            type="search"
            placeholder="Search by Order ID or Product ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Search orders"
          />
          <svg
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Orders Table */}
      <section className="rounded-lg  bg-white shadow">
        <div className="overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <p className="mt-4 text-gray-600">
                {searchTerm ? "No orders match your search" : "No orders found"}
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Order ID
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Quantity
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Total
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {order.order_id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {order.quantity}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {formatCurrency(Number(order.total))}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusBadgeClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => showProduct(order.product_id)}
                          className="rounded-md border border-blue-500 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                          aria-label={`View details for order ${order.order_id}`}
                        >
                          View
                        </button>

                        {order.status == "active" && (
                          <button
                            onClick={() => markDelivered(order.order_id)}
                            disabled={updatingOrderId === order.order_id}
                            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label={`Mark order ${order.order_id} as delivered`}
                          >
                            {updatingOrderId === order.order_id ? (
                              <span className="flex items-center gap-2">
                                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white border-r-transparent"></span>
                                Updating...
                              </span>
                            ) : (
                              "Mark Delivered"
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Product Modal */}
      {modalOpen && selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={closeModal}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="absolute right-3 top-3 text-2xl text-gray-500 hover:text-gray-900 transition-colors"
              aria-label="Close modal"
            >
              ×
            </button>

            <div className="flex flex-col items-center gap-4">
              <Image
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                width={200}
                height={200}
                className="h-48 w-48 rounded-lg object-contain"
                loading="lazy"
                quality={85}
              />

              <div className="w-full text-center">
                <h2
                  id="product-modal-title"
                  className="mb-2 text-2xl font-bold text-gray-900"
                >
                  {selectedProduct.name}
                </h2>
                <p className="mb-3 text-sm text-gray-500">
                  Category:{" "}
                  <span className="font-medium text-gray-700">
                    {selectedProduct.category}
                  </span>
                </p>

                <p className="mb-4 text-sm leading-relaxed text-gray-700">
                  {selectedProduct.description}
                </p>

                <p className="text-lg font-semibold text-blue-600">
                  {formatCurrency(Number(selectedProduct.price))}
                </p>

                <p
                  className={`mt-2 text-sm font-medium ${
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
