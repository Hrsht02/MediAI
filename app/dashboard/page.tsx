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
          <h1 className="text-3xl font-bold text-gray-800">Welcome back 👋</h1>
          <p className="text-gray-500 mt-1">
            {session} — What would you like to do today?
          </p>
        </div>

        {/* Main feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* AI Chat card */}
          <Link
            href="/chat"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-md hover:border-teal-200 transition flex flex-col gap-4"
          >
            <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center text-3xl group-hover:bg-teal-200 transition">
              🩺
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">AI Health Chat</h2>
              <p className="text-sm text-gray-500 mt-1">
                Ask anything — medicines, diseases, symptoms, drug interactions. Get clear, structured answers instantly.
              </p>
            </div>
            <div className="mt-auto flex items-center gap-2">
              <span className="text-sm font-semibold text-teal-600 group-hover:underline">
                Start chatting →
              </span>
              <span className="text-xs bg-teal-50 text-teal-600 border border-teal-200 rounded-full px-2 py-0.5">
                New
              </span>
            </div>
          </Link>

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
                Upload a medicine package photo and get instant AI-powered information — name, uses, dosage and more.
              </p>
            </div>
            <div className="mt-auto">
              <span className="text-sm font-semibold text-green-600 group-hover:underline">
                Upload photo →
              </span>
            </div>
          </Link>
        </div>

        {/* What you can ask section */}
        <div className="bg-gradient-to-br from-teal-600 to-green-600 rounded-2xl p-6 text-white">
          <h3 className="font-bold text-lg mb-4">💬 What you can ask MediAI</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: "💊",
                title: "Medicines",
                examples: ["Side effects of Aspirin", "Ibuprofen vs Paracetamol", "What is Metformin?"],
              },
              {
                icon: "🦠",
                title: "Diseases",
                examples: ["What is Type 2 Diabetes?", "How is hypertension treated?", "Symptoms of dengue"],
              },
              {
                icon: "🤒",
                title: "Symptoms",
                examples: ["Chest pain causes", "Why do I feel dizzy?", "Fever and sore throat"],
              },
            ].map((cat) => (
              <div key={cat.title} className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{cat.icon}</span>
                  <span className="font-semibold text-sm">{cat.title}</span>
                </div>
                <ul className="space-y-1">
                  {cat.examples.map((ex) => (
                    <li key={ex} className="text-xs text-white/80">
                      • {ex}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-xs text-white/60 mt-4">
            For informational purposes only. Always consult a licensed healthcare professional for personal medical advice.
          </p>
        </div>
      </div>
    </main>
  );
}
