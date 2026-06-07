"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, logout } from "@/lib/auth";

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
    } else {
      setSession(s);
    }
  }, [router]);

  function handleLogout() {
    logout();
    router.replace("/");
  }

  if (!session) return null;

  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="bg-white shadow-sm border-b border-green-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💊</span>
            <span className="text-xl font-bold text-green-700">MediAI</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-sm text-gray-500 hidden sm:block">{session}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-600 font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {session} — What would you like to do?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upload card */}
          <Link
            href="/upload"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-md hover:border-green-200 transition flex flex-col gap-4"
          >
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-3xl group-hover:bg-green-200 transition">
              📷
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Identify Medicine</h2>
              <p className="text-sm text-gray-500 mt-1">
                Upload a medicine package photo and get instant AI-powered information.
              </p>
            </div>
            <div className="mt-auto">
              <span className="text-sm font-semibold text-green-600 group-hover:underline">
                Upload now →
              </span>
            </div>
          </Link>

          {/* Info card */}
          <div className="bg-gradient-to-br from-green-600 to-teal-600 rounded-2xl p-8 text-white flex flex-col gap-4">
            <div className="text-3xl">⚕️</div>
            <div>
              <h2 className="text-xl font-bold">How it works</h2>
              <ul className="text-sm mt-2 space-y-2 text-green-100">
                <li>1. Click "Identify Medicine" above</li>
                <li>2. Upload or drag a medicine photo</li>
                <li>3. Gemini AI analyzes the package</li>
                <li>4. Get full info: uses, dosage, side effects</li>
              </ul>
            </div>
            <p className="text-xs text-green-200 mt-auto">
              For informational purposes only. Always consult a doctor.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
