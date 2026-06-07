"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, logout } from "@/lib/auth";

interface Message {
  role: "user" | "model";
  text: string;
}

const SUGGESTED_PROMPTS = [
  "What are the side effects of Ibuprofen?",
  "What is the difference between viral and bacterial infection?",
  "I have a headache and fever — what could it be?",
  "What medicines interact with Warfarin?",
  "Explain Type 2 Diabetes in simple terms",
  "What are symptoms of vitamin D deficiency?",
];

/** Minimal markdown renderer — handles bold, bullets, headers, blockquotes */
function renderMarkdown(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const nodes: React.ReactNode[] = [];
  let key = 0;

  function parseLine(line: string): React.ReactNode {
    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  }

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines (add spacing via margin)
    if (line.trim() === "") {
      nodes.push(<div key={key++} className="h-2" />);
      i++;
      continue;
    }

    // ## Header
    if (line.startsWith("## ")) {
      nodes.push(
        <h3 key={key++} className="font-bold text-gray-800 text-sm mt-3 mb-1">
          {parseLine(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // # Header
    if (line.startsWith("# ")) {
      nodes.push(
        <h2 key={key++} className="font-bold text-gray-900 text-base mt-3 mb-1">
          {parseLine(line.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote (disclaimer)
    if (line.startsWith("> ")) {
      nodes.push(
        <div
          key={key++}
          className="border-l-4 border-yellow-400 bg-yellow-50 px-3 py-2 rounded-r-lg my-2 text-xs text-yellow-800"
        >
          {parseLine(line.slice(2))}
        </div>
      );
      i++;
      continue;
    }

    // Bullet list: - item or * item
    if (line.match(/^[-*] /)) {
      const bullets: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        bullets.push(
          <li key={i} className="flex gap-2">
            <span className="text-green-500 mt-0.5 shrink-0 text-xs">•</span>
            <span>{parseLine(lines[i].slice(2))}</span>
          </li>
        );
        i++;
      }
      nodes.push(
        <ul key={key++} className="space-y-1 my-1">
          {bullets}
        </ul>
      );
      continue;
    }

    // Regular paragraph
    nodes.push(
      <p key={key++} className="text-sm leading-relaxed">
        {parseLine(line)}
      </p>
    );
    i++;
  }

  return nodes;
}

export default function ChatPage() {
  const router = useRouter();
  const [session, setSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/login");
    else setSession(s);
  }, [router]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function handleLogout() {
    logout();
    router.replace("/");
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", text: text.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get response.");
      setMessages([...updatedMessages, { role: "model", text: data.reply }]);
    } catch (err: unknown) {
      setMessages([
        ...updatedMessages,
        {
          role: "model",
          text: "Sorry, I couldn't process your request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  if (!session) return null;

  const isEmpty = messages.length === 0;

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 to-teal-50">
      {/* Nav */}
      <nav className="bg-white shadow-sm border-b border-green-100 shrink-0">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">💊</span>
            <span className="text-xl font-bold text-green-700">MediAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-medium border border-green-200">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              AI Chat Active
            </div>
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

      {/* Chat container */}
      <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-4 py-4 overflow-hidden">

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">

          {/* Welcome screen */}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl flex items-center justify-center text-4xl mb-4 shadow-md">
                🩺
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Ask MediAI Anything</h2>
              <p className="text-gray-500 mt-2 text-sm max-w-md">
                Ask about medicines, diseases, symptoms, drug interactions, or general health questions.
              </p>

              {/* Suggested prompts */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 text-left hover:border-green-300 hover:bg-green-50 hover:text-green-700 transition shadow-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message bubbles */}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {/* AI Avatar */}
              {msg.role === "model" && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-white text-sm shrink-0 mt-1">
                  🩺
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                  msg.role === "user"
                    ? "bg-green-600 text-white rounded-tr-sm"
                    : "bg-white text-gray-800 rounded-tl-sm border border-gray-100"
                }`}
              >
                {msg.role === "user" ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <div className="text-sm leading-relaxed">
                    {renderMarkdown(msg.text)}
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold shrink-0 mt-1 uppercase">
                  {session?.[0] ?? "U"}
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-white text-sm shrink-0 mt-1">
                🩺
              </div>
              <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="shrink-0 bg-white rounded-2xl shadow-md border border-gray-100 p-3 mt-2">
          {/* Suggestions strip (only show when chat is not empty) */}
          {!isEmpty && (
            <div className="flex gap-2 mb-2 overflow-x-auto pb-1 scrollbar-hide">
              {["Side effects", "Drug interactions", "Symptoms", "Dosage", "Alternatives"].map(
                (chip) => (
                  <button
                    key={chip}
                    onClick={() => setInput((prev) => (prev ? prev + " " + chip : chip))}
                    className="shrink-0 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-3 py-1 hover:bg-green-100 transition"
                  >
                    {chip}
                  </button>
                )
              )}
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about any medicine, disease, or symptom…"
              rows={1}
              className="flex-1 resize-none text-sm text-gray-800 placeholder-gray-400 focus:outline-none bg-transparent leading-relaxed max-h-32 overflow-y-auto"
              style={{ height: "auto" }}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 128) + "px";
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="shrink-0 w-9 h-9 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4"
              >
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-2 text-center">
            Press Enter to send · Shift+Enter for new line · For informational use only
          </p>
        </div>
      </div>
    </main>
  );
}
