"use client";
import { useState } from "react";
import {
  FaUsers,
  FaCog,
  FaChartBar,
  FaShoppingCart,
  FaBoxOpen 
} from "react-icons/fa";
import Dashboard from "./components/Dashboard";
import Users from "./components/Users";
import Orders from "./components/orders";
import Settings from "./components/Settings";
import Products from "./components/Products";
import { ToastContainer } from "react-toastify";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-6">
        <h1 className="text-2xl font-bold mb-8">Admin Panel</h1>
        <nav className="space-y-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === "dashboard" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <FaChartBar />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === "users" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <FaUsers />
            <span>Users</span>
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === "products" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <FaShoppingCart />
            <span>products</span>
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === "orders" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <FaBoxOpen />
            <span>Orders</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === "settings" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <FaCog />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {activeTab === "dashboard" ? (
          <Dashboard />
        ) : activeTab === "users" ? (
          <Users />
        ) : activeTab === "orders" ? (
          <Orders />
        ) : activeTab === "settings" ? (
          <Settings/>
        ) : activeTab === "products" ? (
          <Products />
        ) : null}
      </div>
      <ToastContainer position="top-right" autoClose={3000}/>
    </div>
  );
}
