import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner, Button } from "flowbite-react";
import NavbarComp from "./components/NavbarComp";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 800);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner aria-label="Loading" />
        <span className="ml-2 text-sky-700">Loading...</span>
      </div>
    );
  }

  return (
    <>
      <NavbarComp />

      {/* Hero */}
      <div className="bg-sky-700 text-white py-20 px-6 text-center">
        <h1 className="text-4xl font-bold mb-4">SwiftExpress</h1>
        <p className="text-sky-100 text-lg mb-8">
          Fast, reliable courier delivery across Indonesia
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/login">
            {/* Tombol 1: Saat di-hover, background jadi abu-abu gelap (bg-gray-800) */}
            <Button className="rounded-xl transition-colors duration-300 hover:bg-sky-500 hover:text-white hover:scale-105">
              Get started
            </Button>
          </Link>
          <Link to="/tracking">
            {/* Tombol 2: Saat di-hover, warna background berubah jadi biru langit (bg-sky-500) */}
            <Button className="rounded-xl transition-colors duration-300 hover:bg-sky-500 hover:text-white hover:scale-105">
              Track package
            </Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 px-6 bg-white">
        <h2 className="text-2xl font-bold text-center text-sky-900 mb-10">
          Why choose SwiftExpress?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-sky-50 rounded-xl border border-sky-100">
            <div className="text-4xl mb-4">🚚</div>
            <h3 className="font-bold text-sky-800 mb-2">Fast delivery</h3>
            <p className="text-sky-600 text-sm">1–5 days across Indonesia</p>
          </div>
          <div className="text-center p-6 bg-sky-50 rounded-xl border border-sky-100">
            <div className="text-4xl mb-4">📍</div>
            <h3 className="font-bold text-sky-800 mb-2">Real-time tracking</h3>
            <p className="text-sky-600 text-sm">
              Always know where your package is
            </p>
          </div>
          <div className="text-center p-6 bg-sky-50 rounded-xl border border-sky-100">
            <div className="text-4xl mb-4">🛡️</div>
            <h3 className="font-bold text-sky-800 mb-2">Insured packages</h3>
            <p className="text-sky-600 text-sm">
              Your items are always protected
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-sky-50 py-12 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-sky-700">50+</div>
            <div className="text-sky-600 text-sm mt-1">Cities covered</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-sky-700">200+</div>
            <div className="text-sky-600 text-sm mt-1">Active couriers</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-sky-700">99%</div>
            <div className="text-sky-600 text-sm mt-1">On-time delivery</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-sky-800 text-sky-200 text-center py-6 text-sm">
        © 2025 SwiftExpress. All rights reserved.
      </div>
    </>
  );
}

export default App;