"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSession, logout } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function Home() {
  const [session, setSession] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setSession(getSession());
  }, []);

  function handleLogout() {
    logout();
    setSession(null);
  }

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
            {session ? (
              <>
                <span className="text-sm text-gray-500">{session}</span>
                <Link
                  href="/dashboard"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-500 hover:text-red-500 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm text-gray-600 hover:text-green-700 font-medium transition">
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 gap-8">
        <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium">
          <span>✨</span> Powered by Gemini Vision AI
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-800 leading-tight max-w-3xl">
          Your AI-Powered{" "}
          <span className="text-green-600">Health Assistant</span>
        </h1>

        <p className="text-lg text-gray-500 max-w-xl">
          Chat about any medicine, disease, or symptom — or upload a medicine photo for instant identification. All powered by Gemini AI.
        </p>

        <div className="flex gap-4 flex-wrap justify-center">
          <Link
            href={session ? "/chat" : "/signup"}
            className="bg-green-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-700 transition shadow-md hover:shadow-lg"
          >
            🩺 Start Health Chat
          </Link>
          <Link
            href={session ? "/upload" : "/signup"}
            className="bg-white text-green-700 border border-green-300 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-50 transition"
          >
            📷 Scan Medicine
          </Link>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl w-full">
          {[
            { icon: "🩺", title: "AI Health Chat", desc: "Ask anything about medicines, diseases, symptoms, or drug interactions. Get structured answers instantly." },
            { icon: "📷", title: "Medicine Scanner", desc: "Upload a photo of any medicine package — Gemini Vision identifies it and gives you complete details." },
            { icon: "⚡", title: "Instant & Clear", desc: "Well-structured responses with sections, bullet points, and plain-language explanations." },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-800 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center py-6 text-sm text-gray-400">
        MediAI — For informational purposes only. Always consult a doctor.
      </footer>
    </main>
  );
}
