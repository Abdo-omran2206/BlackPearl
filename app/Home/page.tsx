"use client";
import ProductCard from "./components/ProductCard";
import { useEffect, useState, useCallback, useMemo } from "react";
import Navbar from "./components/Navbar";
import Link from "next/link";
import { ToastContainer } from "react-toastify";
import { FaShoppingCart, FaCog, FaBox, FaQuestionCircle } from "react-icons/fa";
import Head from "next/head";

interface ProductModel {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category: string;
  unique_id: string;
}
export default function HomePage() {
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<string>("All Category");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    document.title = "Home";
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${apiUrl}/api/products/`);
        if (!res.ok)
          throw new Error(`Failed to fetch products: ${res.statusText}`);

        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load products"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 🧠 Get unique categories
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((p) => p.category))
    ).filter(Boolean);
    return ["All Category", ...uniqueCategories];
  }, [products]);

  // 🧩 Filtered products (by category + search)
  const filteredProducts = useMemo(() => {
    // First filter by category
    const filteredByCategory =
      selectedCategory === "All Category"
        ? products
        : products.filter((p) => p.category === selectedCategory);

    // Then filter by search term if present
    if (!searchTerm.trim()) {
      return filteredByCategory;
    }

    const term = searchTerm.toLowerCase();
    return filteredByCategory.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term)
    );
  }, [products, selectedCategory, searchTerm]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);

  // Close drawer on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    if (drawerOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className="text-black h-screen flex flex-col overflow-hidden">
      <Head>
        <title>Home</title>
      </Head>
      {/* Navbar with search - no longer resets category */}
      <Navbar
        onSearch={(query) => setSearchTerm(query)}
        onOpenDrawer={openDrawer}
      />

      <main className="flex gap-4 flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className="w-20 md:w-56 h-full overflow-y-auto shrink-0 bg-white"
          aria-label="Sidebar navigation"
        >
          <nav>
            <ul className="mx-7 my-5 text-md gap-3 flex flex-col">
              {categories.map((category) => (
                <li key={category}>
                  <button
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left relative ml-4 pb-1 transition-all duration-300 ${
                      selectedCategory === category
                        ? "font-semibold text-blue-600"
                        : "hover:text-blue-500"
                    } before:content-[''] before:absolute before:left-0 before:bottom-0 before:h-0.5 before:bg-blue-500 before:transition-all before:duration-300 ${
                      selectedCategory === category
                        ? "before:w-full"
                        : "before:w-0 hover:before:w-full"
                    }`}
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main section - scrollable */}
        <section className="flex-1 bg-gray-200 p-4 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading products...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center max-w-md">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <h2 className="text-xl font-semibold mb-2">
                  Error Loading Products
                </h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-gray-400 text-5xl mb-4">📦</div>
                <h2 className="text-xl font-semibold mb-2">
                  No Products Found
                </h2>
                <p className="text-gray-600">
                  {searchTerm
                    ? `No results for "${searchTerm}"${
                        selectedCategory !== "All Category"
                          ? ` in "${selectedCategory}"`
                          : ""
                      }.`
                    : selectedCategory === "All Category"
                    ? "Check back later for new items!"
                    : `No products found in "${selectedCategory}".`}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-600">
                Showing {filteredProducts.length} product
                {filteredProducts.length !== 1 ? "s" : ""}{" "}
                {selectedCategory !== "All Category" &&
                  `in "${selectedCategory}"`}
                {searchTerm && ` matching "${searchTerm}"`}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    id={item.unique_id}
                    imageSrc={item.image_url || "/placeholder.jpg"}
                    title={item.name}
                    description={item.description}
                    price={item.price}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
      {/* Drawer overlay and content */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 transition-opacity"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <aside
            className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-50 p-4 flex flex-col gap-4 animate-slide-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
          >
            <div className="flex items-center justify-between">
              <h2 id="drawer-title" className="text-lg font-semibold">
                Quick Menu
              </h2>
              <button
                type="button"
                className="text-sm text-gray-600 hover:text-black px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                onClick={closeDrawer}
                aria-label="Close menu"
              >
                Close
              </button>
            </div>
            <nav
              className="border-t pt-3 space-y-2"
              aria-label="Quick menu navigation"
            >
              <Link
                href="/Home/cart"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                onClick={closeDrawer}
              >
                <FaShoppingCart className="text-lg" /> Cart
              </Link>
              
              <Link
                href="/Home/orders"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                onClick={closeDrawer}
              >
                <FaBox className="text-lg" /> Orders
              </Link>

              <Link
                href="/Home/settings"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                onClick={closeDrawer}
              >
                <FaCog className="text-lg" /> Settings
              </Link>

              <Link
                href="/Home/help"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                onClick={closeDrawer}
              >
                <FaQuestionCircle className="text-lg" /> Help
              </Link>
            </nav>
          </aside>
        </>
      )}
      <ToastContainer position="bottom-right" />
    </div>
  );
}
