"use client";
import Image from "next/image";
import ProductCard from "./components/ProductCard";
import {
  FaShippingFast,
  FaLock,
  FaCashRegister,
  FaTimes,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import { FiMenu } from "react-icons/fi";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";


interface ProductModel {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category: string;
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const router = useRouter();

  useEffect(() => {
    document.title = "BlackPearl";
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/products/featured/latest")
      .then((response) => response.json())
      .then((data) => {
        setFeaturedProducts(data.products);
      })
      .catch((error) => {
        console.error("Error fetching featured products:", error);
      });
  }, []);

  const features = [
    {
      icon: <FaShippingFast className="text-black" size={60} />,
      title: "Fast Shipping",
      description:
        "Get your orders delivered swiftly and securely to your doorstep—no delays, no hassle.",
    },
    {
      icon: <FaLock className="text-black" size={60} />,
      title: "Secure Payments",
      description:
        "Shop confidently with our encrypted payment system ensuring complete data protection.",
    },
    {
      icon: <FaCashRegister className="text-black" size={60} />,
      title: "Exclusive Deals",
      description:
        "Gain access to members-only discounts, early product launches, and special offers.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen gap-5 text-gray-900">
      {/* ================= HEADER ================= */}
      <motion.header
        initial={{ opacity: 0, y: -100, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-linear-to-r from-gray-100 to-gray-300 shadow-md sticky top-0 z-50 backdrop-blur-sm bg-opacity-95"
      >
        <nav className="container mx-auto flex justify-between items-center px-4 py-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-full flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="Black Pearl Logo"
                width={50}
                height={50}
                className="rotate-y-180"
              />
            </div>
            <span className="text-2xl font-extrabold text-black">
              BlackPearl
            </span>
          </div>

          {/* Desktop Nav */}
          <ul className="hidden md:flex gap-8 items-center">
            {["Home", "Products", "About", "Contact"].map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase()}`}
                  className="hover:text-gray-700 transition-colors font-medium"
                >
                  {item}
                </a>
              </li>
            ))}
            <li>
              <button
                onClick={() => router.push("/account/login")}
                className="rounded-xl hover:cursor-pointer px-8 py-2 bg-black text-white hover:bg-gray-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
              >
                Login
              </button>
            </li>
          </ul>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <FaTimes size={28} className="text-black" />
            ) : (
              <FiMenu size={28} className="text-black" />
            )}
          </button>
        </nav>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-300 shadow-lg">
            <ul className="flex flex-col gap-4 p-6">
              {["Home", "Products", "About", "Contact"].map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase()}`}
                    className="block hover:text-gray-600 transition-colors font-medium"
                  >
                    {item}
                  </a>
                </li>
              ))}
              <li>
                <button className="w-full rounded-xl px-8 py-2 bg-black text-white hover:bg-gray-800 transition-colors font-semibold">
                  Login
                </button>
              </li>
            </ul>
          </div>
        )}
      </motion.header>

      {/* ================= HERO SECTION ================= */}
      <section
        className="min-h-screen flex items-center justify-center px-6 py-16 overflow-hidden"
        id="home"
      >
        <div className="container mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-15">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-8 max-w-2xl text-center lg:text-left"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight text-gray-900">
              Elite Firearms & Tactical Gear
            </h1>
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
              Discover a curated collection of precision-engineered firearms and
              accessories — built for unmatched reliability, performance, and
              style.
            </p>
            <button
              onClick={() => router.push("/Home")}
              className="mx-auto  hover:cursor-pointer lg:mx-0 px-10 py-4 rounded-2xl bg-black text-white hover:bg-gray-800 transition-all duration-300 max-w-sm font-semibold text-lg shadow-xl hover:shadow-2xl hover:scale-105 flex items-center justify-center gap-3"
            >
              Shop the Arsenal
            </button>
          </motion.div>

          {/* Image */}
          <div className="relative flex justify-center items-center h-[500px]">
            {/* Background glow */}
            <div className="absolute -inset-8  blur-3xl rounded-full"></div>

            {/* Container for drag constraints */}
            <motion.div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96 flex items-center justify-center cursor-grab active:cursor-grabbing">
              <motion.div
                drag
                dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                dragElastic={0.3}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, x: 100, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className=" rounded-2xl  flex items-center justify-center"
              >
                <Image
                  src="/pirate-ship-hand-drawn-vector-illustration-black-pearl-lettering-75867484-removebg-preview.png"
                  alt="Black Pearl"
                  width={400}
                  height={400}
                  className="object-contain select-none pointer-events-none"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED PRODUCTS ================= */}
      <section id="products" className="py-20 bg-white">
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative text-center font-extrabold text-3xl md:text-4xl mb-10
      after:content-[''] after:block after:w-1/4 after:h-[3px] after:bg-black after:mx-auto after:mt-3"
        >
          Featured Products
        </motion.h1>

        <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 p-4">
          {featuredProducts.length > 0 ? (
            featuredProducts.map((product: ProductModel) => (
              <motion.div
                key={product.id}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ProductCard
                  imageSrc={product.image_url}
                  title={product.name}
                  description={product.description}
                  price={product.price}
                />
              </motion.div>
            ))
          ) : (
            <p>Loading featured products...</p>
          )}
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="bg-[#D9D9D9] py-20 px-6" id="about">
        <div className="container mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative font-extrabold text-3xl md:text-5xl mb-12
            after:content-[''] after:block after:w-28 after:h-[3px] after:bg-black after:mt-3"
          >
            Why Choose Us
          </motion.h1>

          <div className="flex flex-wrap justify-center gap-30 text-center md:text-left">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.4 }}
                className="flex flex-col items-center md:items-start max-w-xs gap-4"
              >
                {feature.icon}
                <h3 className="text-2xl font-bold">{feature.title}</h3>
                <p className="text-gray-700">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= NEWSLETTER / CTA ================= */}
      <section className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1
            className="relative font-extrabold text-3xl md:text-4xl mb-6
            after:content-[''] after:block after:w-32 after:h-[3px] after:bg-black after:mx-auto after:mt-3"
          >
            Never Miss a Deal
          </h1>
          <p className="text-lg md:text-xl text-gray-700 mb-6">
            Subscribe now to receive exclusive discounts, early product access,
            and tactical updates straight to your inbox.
          </p>
          <button
            onClick={() => router.push("/account/register")}
            className="bg-black hover:cursor-pointer text-white px-10 py-4 rounded-xl hover:bg-gray-800 transition-colors font-semibold shadow-lg hover:shadow-xl text-lg"
          >
            Join the Arsenal
          </button>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#D9D9D9] text-black mt-auto" id="contact">
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {/* Logo */}
            <div>
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Image
                  src="/logo.png"
                  alt="BlackPearl Logo"
                  width={150}
                  height={150}
                  className="rotate-y-180 mb-4"
                />
              </motion.div>
              <p className="text-gray-700">
                BlackPearl — your trusted source for premium firearms and
                tactical equipment.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-xl font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                {["Home", "Products", "About", "Contact"].map((item) => (
                  <li key={item}>
                    <a
                      href={`#${item.toLowerCase()}`}
                      className="text-gray-700 hover:text-black"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-bold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-700">
                <li>123 Tactical Way</li>
                <li>Phoenix, AZ 85001</li>
                <li>contact@blackpearl.com</li>
                <li>(555) 123-4567</li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-xl font-bold mb-4">Legal</h3>
              <ul className="space-y-2">
                {["Privacy Policy", "Terms of Service", "Shipping Info"].map(
                  (item) => (
                    <li key={item}>
                      <a href="#" className="text-gray-700 hover:text-black">
                        {item}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-400 mt-8 pt-8 text-center text-gray-700 text-sm">
            <p>
              &copy; {new Date().getFullYear()} BlackPearl. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
