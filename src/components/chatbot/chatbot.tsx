"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! Ask me to find gear on GearShare (e.g., “used camera under 30000”) or ask how buying and selling works.",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply || "No response." },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <section className="fixed bottom-20 right-4 z-50 flex h-[min(520px,75vh)] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-paper shadow-card">
          <div className="flex items-center justify-between bg-forest px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-xl bg-lime text-forest">
                <Sparkles size={16} />
              </span>
              <div>
                <h3 className="text-sm font-extrabold">GearShare Assistant</h3>
                <p className="text-[10px] text-white/65">
                  Powered by live listings &amp; Gemini
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="grid size-8 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-6 ${
                  message.role === "user"
                    ? "ml-auto bg-forest text-white"
                    : "border border-ink/10 bg-white text-ink"
                }`}
              >
                {message.content}
              </div>
            ))}

            {isLoading && (
              <p className="text-xs text-muted-foreground">Searching listings…</p>
            )}
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-ink/10 bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about gear or marketplace…"
              className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-olive"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest text-lime transition-colors hover:bg-[#234235] disabled:opacity-50"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="btn-dark fixed bottom-5 right-5 z-50 inline-flex h-12 items-center gap-2 rounded-full px-5 text-xs font-extrabold shadow-card"
      >
        {isOpen ? (
          <>
            <X size={16} /> Close
          </>
        ) : (
          <>
            <MessageCircle size={16} className="text-lime" /> Assistant
          </>
        )}
      </button>
    </>
  );
}
