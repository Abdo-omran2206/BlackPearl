"use client";
import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { MdDelete } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import Link from "next/link";

interface CartItem {
  id: number;
  user_id: string;
  product_id: string;
  quantity: number;
  price: number;
  status: string;
  created_at: string;
  product_name: string;
  product_image: string;
}

export default function CartPage() {
  useEffect(() => {
    document.title = "Cart — BlackPearl";
  }, []);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem("userId"); // ✅ safer to read inside useEffect
    if (!userId) {
      setError("No user ID found. Please log in.");
      setLoading(false);
      return;
    }

    const fetchCart = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${apiUrl}/api/cart?userId=${userId}`);
        if (!res.ok) throw new Error(`Failed to fetch cart: ${res.statusText}`);
        const data = await res.json();

        // Normalize types: ensure price is number
        const parsed = (data.cart || []).map((item: unknown) => {
          const parsedItem = item as Partial<CartItem> & {
            price?: string | number;
          };
          return {
            ...parsedItem,
            price: parseFloat(String(parsedItem.price ?? 0)),
          } as CartItem;
        });

        setCartItems(parsed);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err instanceof Error ? err.message : "Error loading cart");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const onDelete = async (product_id: string) => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      toast.error("You need to log in first!");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id, userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove item.");
      }

      toast.success("🗑️ Item removed successfully!");
      // ✅ Optional: refresh the cart list without reloading
      setCartItems((prev) =>
        prev.filter((item) => item.product_id !== product_id)
      );
    } catch (error) {
      console.error("❌ Error deleting item:", error);
      toast.error("Failed to remove item from cart.");
    }
  };

  const onCheckout = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      toast.error("You must log in before checkout!");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/cart/checkout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout failed");
      }

      toast.success("✅ Checkout completed successfully!");
      // Optionally clear cart state here
      setCartItems([]);
    } catch (error) {
      console.error("❌ Checkout failed:", error);
      toast.error("Checkout failed. Please try again.");
    }
  };

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );
  const shipping = 0;
  const total = subtotal + shipping;

  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-600">
        Loading your cart...
      </div>
    );

  if (error)
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        {error}
      </div>
    );

  if (cartItems.length === 0)
    return (
      <div className="flex flex-col flex-1 items-center justify-center mt-20 text-gray-600 text-center gap-5">
        <p className="mb-4 text-lg">
          🛒 Your cart is empty. Start adding some products!
        </p>

        <nav className="text-sm flex flex-col sm:flex-row gap-4 sm:gap-6 items-center justify-center">
          <Link
            href="/Home"
            className="border border-blue-500 text-blue-500 px-6 py-2 rounded-lg hover:bg-blue-500 hover:text-white transition-colors duration-200"
          >
            Go to Home
          </Link>
          <p>OR</p>
          <Link
            href="/Home/orders"
            className="border border-blue-500 text-blue-500 px-6 py-2 rounded-lg hover:bg-blue-500 hover:text-white transition-colors duration-200"
          >
            Go to Orders
          </Link>
        </nav>
      </div>
    );

  return (
    <div className="text-black p-4 md:p-6">
      <header className="mb-6">
        <nav className="mb-6 text-sm">
          <Link href="/Home" className="text-blue-600 hover:underline">
            Home
          </Link>
          <span className="mx-2 text-gray-500">/</span>
          <span className="text-gray-700">Cart</span>
        </nav>
        <h1 className="text-2xl md:text-3xl font-bold">Your Cart</h1>
        <p className="text-gray-600">Review items and proceed to checkout.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 🧺 Items */}
        <section className="lg:col-span-2 bg-white rounded-lg shadow p-4 md:p-6 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0"
            >
              <div className="relative h-20 w-20 bg-gray-200 rounded overflow-hidden">
                <Image
                  src={item.product_image || "/placeholder.jpg"}
                  alt={item.product_name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{item.product_name}</h3>
                <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
              </div>
              <div className="text-right">
                <div className="font-semibold">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">
                  ${item.price.toFixed(2)} each
                </div>
              </div>
              <button
                onClick={() => onDelete(item.product_id)}
                className="p-2 rounded-full hover:bg-red-100 transition-colors duration-200 hover:cursor-pointer"
                title="Remove item"
              >
                <MdDelete
                  size={24}
                  className="text-red-500 hover:text-red-600"
                />
              </button>
            </div>
          ))}
        </section>

        {/* 💰 Summary */}
        <aside className="bg-white rounded-lg shadow p-4 md:p-6 space-y-4 h-fit">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="flex justify-between text-sm text-gray-700">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-700">
            <span>Shipping</span>
            <span>${shipping.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold border-t pt-3">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button
            onClick={onCheckout}
            className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 hover:cursor-pointer transition-colors duration-200 mt-4"
          >
            Checkout
          </button>
        </aside>
      </div>
      <ToastContainer position="top-left" />
    </div>
  );
}
