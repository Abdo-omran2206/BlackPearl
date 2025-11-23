import Image from "next/image";
import { FaCartShopping } from "react-icons/fa6";
import { useRouter } from "next/navigation";
interface ProductCardProps {
  imageSrc?: string;
  title?: string;
  description?: string;
  price?: number | string;
  // Define any props if needed
}

export default function ProductCard({
  imageSrc,
  title,
  description,
  price,
}: ProductCardProps) {
  const router = useRouter();
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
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
          {description || "Product description goes here."}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-black">
            ${price ?? "0.00"}
          </span>
          <button 
          onClick={()=> router.push('/Home')}
          className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 hover:cursor-pointer transition-colors duration-300 flex items-center gap-2">
            Add to Cart
            <FaCartShopping size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
