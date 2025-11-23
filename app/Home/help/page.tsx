import Link from "next/link";
import { useEffect } from "react";

export default function HelpPage() {
  useEffect(() => {
    document.title = "Help — BlackPearl";
  }, []);
  return (
    <div className="text-black p-4 md:p-6">
      <header className="mb-6">
         <nav className="mb-6 text-sm">
          <Link href="/Home" className="text-blue-600 hover:underline">
            Home
          </Link>
          <span className="mx-2 text-gray-500">/</span>
          <span className="text-gray-700">Help</span>
        </nav>
        <h1 className="text-2xl md:text-3xl font-bold">Help & Support</h1>
        <p className="text-gray-600">Find answers or get in touch with us.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FAQ */}
        <section className="lg:col-span-2 bg-white rounded-lg shadow p-4 md:p-6 space-y-4">
          <h2 className="text-lg font-semibold">Frequently Asked Questions</h2>
          <details className="border rounded">
            <summary className="px-4 py-2 cursor-pointer">How do I track my order?</summary>
            <p className="px-4 py-2 text-gray-700">Go to Orders, find your order, and click View.</p>
          </details>
          <details className="border rounded">
            <summary className="px-4 py-2 cursor-pointer">How can I update my profile?</summary>
            <p className="px-4 py-2 text-gray-700">Visit Settings and edit your profile information.</p>
          </details>
        </section>

        {/* Contact */}
        <aside className="bg-white rounded-lg shadow p-4 md:p-6 space-y-3 h-fit">
          <h2 className="text-lg font-semibold">Contact Us</h2>
          <p className="text-sm text-gray-700">Email: support@example.com</p>
          <p className="text-sm text-gray-700">Phone: +1 (555) 123-4567</p>
          <button className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800">Open a Ticket</button>
        </aside>
      </div>
    </div>
  );
}


