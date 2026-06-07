"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, logout } from "@/lib/auth";

export default function UploadPage() {
  const router = useRouter();
  const [session, setSession] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/login");
    else setSession(s);
  }, [router]);

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Max 10 MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  async function handleAnalyze() {
    if (!preview) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: preview }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      // Store result in sessionStorage and navigate
      sessionStorage.setItem("mediai_result", data.result);
      sessionStorage.setItem("mediai_image", preview);
      router.push("/result");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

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
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">💊</span>
            <span className="text-xl font-bold text-green-700">MediAI</span>
          </Link>
          <div className="flex gap-4 items-center">
            <span className="text-sm text-gray-500 hidden sm:block">{session}</span>
            <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-600 font-medium transition">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
        <div className="mb-8">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-green-600 transition">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mt-3">Identify Medicine</h1>
          <p className="text-gray-500 mt-1">Upload a clear photo of the medicine package.</p>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !preview && fileRef.current?.click()}
          className={`relative rounded-2xl border-2 border-dashed transition cursor-pointer flex flex-col items-center justify-center min-h-64 ${
            dragging
              ? "border-green-400 bg-green-50"
              : preview
              ? "border-green-300 bg-white"
              : "border-gray-200 bg-white hover:border-green-300 hover:bg-green-50"
          }`}
        >
          {preview ? (
            <div className="w-full p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Medicine preview"
                className="w-full max-h-80 object-contain rounded-xl"
              />
              <button
                onClick={(e) => { e.stopPropagation(); setPreview(null); if (fileRef.current) fileRef.current.value = ""; }}
                className="mt-3 w-full text-sm text-gray-500 hover:text-red-500 transition"
              >
                ✕ Remove image
              </button>
            </div>
          ) : (
            <div className="text-center p-8">
              <div className="text-5xl mb-4">📷</div>
              <p className="font-semibold text-gray-700">Drop your image here</p>
              <p className="text-sm text-gray-400 mt-1">or click to browse</p>
              <p className="text-xs text-gray-300 mt-2">JPG, PNG, WEBP — max 10 MB</p>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
        />

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {!preview && (
            <button
              onClick={() => fileRef.current?.click()}
              className="flex-1 bg-white border border-green-300 text-green-700 py-3 rounded-xl font-semibold hover:bg-green-50 transition"
            >
              Browse Files
            </button>
          )}
          <button
            onClick={handleAnalyze}
            disabled={!preview || loading}
            className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⚙️</span> Analyzing…
              </>
            ) : (
              <>✨ Identify Medicine</>
            )}
          </button>
        </div>

        {loading && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <p className="text-green-700 font-medium">🔍 Gemini is analyzing your medicine…</p>
            <p className="text-sm text-green-500 mt-1">This usually takes a few seconds.</p>
          </div>
        )}
      </div>
    </main>
  );
}
