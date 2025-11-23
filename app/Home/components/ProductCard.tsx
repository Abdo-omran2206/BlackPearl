"use client";

import Image from "next/image";
import { FaCartShopping } from "react-icons/fa6";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

interface ProductCardProps {
  id?: string | number;
  imageSrc?: string;
  title?: string;
  description?: string;
  price?: number | string;
}

export default function ProductCard({
  id,
  imageSrc,
  title,
  description,
  price,
}: ProductCardProps) {
  const formattedPrice =
    typeof price === "number" ? price.toFixed(2) : price ?? "0.00";

  const router = useRouter();
  const addToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        toast.error("You Should Make an Account First")
        setTimeout(()=>{
          router.replace("/account/login")
        },1500)
        return
      }

      const response = await fetch("http://localhost:5000/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: id,
          quantity: 1,
          userId: userId,
          price: price,
        }),
      });

      if (!response.ok) throw new Error("Failed to add to cart");

      toast.success("✅ Added to Cart!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("❌ Failed to add to cart");
    }
  };

  return (
    <Link href={`/Home/products/${id ?? "unknown"}`} className="block">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl group cursor-pointer">
        <div className="relative overflow-hidden bg-gray-100 h-64">
          <Image
            src={imageSrc || "/product-image.jpg"}
            alt={title || "Product"}
            width={300}
            height={200}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
        </div>

        <div className="p-6">
          <h3 className="text-xl font-bold mb-2 text-gray-800">
            {title || "Product Title"}
          </h3>
          <p className="text-gray-600 mb-4 text-sm">
            {description
              ? description.length > 150
                ? `${description.slice(0, 150)}...`
                : description
              : "Product description goes here."}
          </p>

          <div className="flex justify-between items-center">
            <span className="text-2xl font-bold text-black">
              ${formattedPrice}
            </span>
            <button
              aria-label="Add to cart"
              onClick={addToCart}
              className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition-colors duration-300 flex items-center gap-2"
            >
              Add to Cart
              <FaCartShopping size={18} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
