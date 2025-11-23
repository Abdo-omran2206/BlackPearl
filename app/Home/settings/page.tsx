"use client";
import { useState, useEffect } from "react";
// Title set client-side
import Link from "next/link";

export default function SettingsPage() {
  useEffect(() => {
    document.title = "Settings — BlackPearl";
  }, []);
  return (
    <div className="text-black p-4 md:p-6">
      <header className="mb-6">
        <nav className="mb-6 text-sm">
          <Link href="/Home" className="text-blue-600 hover:underline">
            Home
          </Link>
          <span className="mx-2 text-gray-500">/</span>
          <span className="text-gray-700">Settings</span>
        </nav>
        <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <section className="lg:col-span-2 bg-white rounded-lg shadow p-4 md:p-6 space-y-4">
          <h2 className="text-lg font-semibold">Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Name</label>
              <input className="w-full border rounded px-3 py-2" defaultValue="John Doe" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <input className="w-full border rounded px-3 py-2" defaultValue="john@example.com" />
            </div>
          </div>
          <button className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800">Save Changes</button>
        </section>

        {/* Preferences */}
        <aside className="bg-white rounded-lg shadow p-4 md:p-6 space-y-3 h-fit">
          <h2 className="text-lg font-semibold">Preferences</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" defaultChecked />
            Dark mode
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" />
            Email notifications
          </label>
        </aside>
      </div>
    </div>
  );
}


