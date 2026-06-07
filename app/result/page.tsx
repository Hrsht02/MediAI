"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, logout } from "@/lib/auth";
import { parseMarkdownSections, Section } from "@/lib/parseMarkdown";

const SECTION_ICONS: Record<string, string> = {
  "Medicine Name": "💊",
  "Generic Name": "🧬",
  "Used For": "🎯",
  "How it Works": "⚙️",
  "How it works": "⚙️",
  "Common Dosage": "📏",
  "Possible Side Effects": "⚠️",
  "Side Effects": "⚠️",
  "Precautions": "🛡️",
  "Storage": "🗄️",
  "Important Warning": "🚨",
};

const SECTION_COLORS: Record<string, string> = {
  "Medicine Name": "from-green-500 to-teal-500",
  "Generic Name": "from-blue-500 to-indigo-500",
  "Used For": "from-purple-500 to-pink-500",
  "How it Works": "from-orange-400 to-red-400",
  "How it works": "from-orange-400 to-red-400",
  "Common Dosage": "from-teal-500 to-cyan-500",
  "Possible Side Effects": "from-yellow-500 to-orange-500",
  "Side Effects": "from-yellow-500 to-orange-500",
  "Precautions": "from-blue-400 to-blue-600",
  "Storage": "from-gray-400 to-gray-600",
  "Important Warning": "from-red-500 to-rose-600",
};

function SectionCard({ section }: { section: Section }) {
  const icon = SECTION_ICONS[section.title] ?? "📋";
  const gradient = SECTION_COLORS[section.title] ?? "from-green-500 to-teal-500";

  // First section (Medicine Name) gets a hero style
  const isHero = section.title === "Medicine Name";

  if (isHero) {
    return (
      <div className={`bg-gradient-to-r ${gradient} rounded-2xl p-6 text-white shadow-md`}>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{icon}</span>
          <span className="text-sm font-medium opacity-80 uppercase tracking-wide">{section.title}</span>
        </div>
        <p className="text-3xl font-extrabold">{section.content.join(" ")}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className={`bg-gradient-to-r ${gradient} px-5 py-3 flex items-center gap-2`}>
        <span className="text-xl">{icon}</span>
        <h3 className="font-bold text-white text-sm uppercase tracking-wide">{section.title}</h3>
      </div>
      <div className="p-5">
        {section.content.length === 0 ? (
          <p className="text-gray-400 text-sm italic">No information available.</p>
        ) : (
          <ul className="space-y-2">
            {section.content.map((line, i) => (
              <li
                key={i}
                className={`text-sm text-gray-700 ${
                  line.startsWith("•") ? "flex gap-2" : ""
                }`}
              >
                {line.startsWith("•") ? (
                  <>
                    <span className="text-green-500 mt-0.5 shrink-0">•</span>
                    <span>{line.slice(2)}</span>
                  </>
                ) : (
                  line
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const [session, setSession] = useState<string | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [raw, setRaw] = useState("");
  const [notIdentified, setNotIdentified] = useState(false);

  useEffect(() => {
    const s = getSession();
    if (!s) { router.replace("/login"); return; }
    setSession(s);

    const result = sessionStorage.getItem("mediai_result");
    const img = sessionStorage.getItem("mediai_image");

    if (!result) { router.replace("/upload"); return; }

    setRaw(result);
    setImage(img);

    if (result.toLowerCase().includes("cannot confidently identify")) {
      setNotIdentified(true);
    } else {
      setSections(parseMarkdownSections(result));
    }
  }, [router]);

  function handleLogout() {
    logout();
    router.replace("/");
  }

  if (!session) return null;

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 to-teal-50">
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

      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/upload" className="text-sm text-gray-400 hover:text-green-600 transition">
            ← Analyze another
          </Link>
          <Link
            href="/upload"
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition"
          >
            📷 New Scan
          </Link>
        </div>

        {/* Image thumbnail */}
        {image && (
          <div className="mb-6 bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="Analyzed medicine" className="max-h-48 object-contain rounded-xl" />
          </div>
        )}

        {notIdentified ? (
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="text-xl font-bold text-gray-800">Could Not Identify</h2>
            <p className="text-gray-500 mt-2 text-sm">
              Gemini could not confidently identify this medicine from the image. Try uploading a clearer photo of the package label.
            </p>
            <Link
              href="/upload"
              className="mt-6 inline-block bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition"
            >
              Try Again
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sections.map((section, i) => (
              <SectionCard key={i} section={section} />
            ))}

            {sections.length === 0 && raw && (
              // Fallback: render raw text if parsing found nothing
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">{raw}</pre>
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-8 pb-4">
          ⚠️ For informational purposes only. Always consult a licensed healthcare professional.
        </p>
      </div>
    </main>
  );
}
