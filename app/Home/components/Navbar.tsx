"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { FaSearch, FaUser } from "react-icons/fa";
import { GrLinkPrevious } from "react-icons/gr";
interface NavbarProps {
  onOpenDrawer?: () => void;
  onSearch?: (query: string) => void; // callback for parent (HomePage)
}

export default function Navbar({ onOpenDrawer, onSearch }: NavbarProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  // navigate home on logo click
  const handleLogoClick = () => {
    router.push("/Home");
  };

  // handle form submit
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (search.trim() === "") return;
    if (onSearch) {
      onSearch(search.trim());
    } else {
      router.push(`/Home?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="px-5 p-2 border-b bg-white shadow-sm sticky top-0 z-30">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Logo */}
        <div className="flex items-center justify-center md:justify-start">
          <Image
            src="/logo.png"
            alt="Logo"
            height={64}
            width={64}
            className="hover:cursor-pointer rotate-y-180"
            onClick={handleLogoClick}
          />
        </div>

        {/* Search */}
        <div className="w-full md:max-w-xl">
          <form
            className="flex items-center w-full bg-gray-200 rounded-md p-2 shadow-sm"
            onSubmit={handleSearch}
            onChange={handleSearch}
          >
            <button
              type="submit"
              aria-label="Search"
              className="p-2 text-gray-600 hover:text-gray-800"
            >
              <FaSearch size={18} className="text-black" />
            </button>
            <input
              id="search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 pl-2 outline-none text-sm bg-gray-200 placeholder-gray-500"
              placeholder="Search products, e.g., 'M4 carbine'"
            />
          </form>
        </div>

        {/* User / Drawer Button */}
        <div className="flex items-center justify-center md:justify-end gap-5">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center space-x-2 bg-gray-700 text-white px-3 py-2 rounded-md hover:bg-gray-800"
          >
            <span className="flex gap-3 justify-center items-center">
              <GrLinkPrevious /> Menu
            </span>
          </button>
          <FaUser size={45} className="bg-gray-200 p-1 rounded-full" />
        </div>
      </div>
    </header>
  );
}
