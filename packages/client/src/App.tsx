import { useState, useRef, useEffect } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { ScrollArea } from "./components/ui/scroll-area";

interface Message {
  from: "user" | "bot";
  text: string;
}

function stripMarkdown(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")  // remove bold
    .replace(/\*(.*?)\*/g, "$1")      // remove italics
    .replace(/`(.*?)`/g, "$1")        // remove inline code
    .replace(/\n/g, "\n");            // keep newlines
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!prompt.trim()) return;
    const userMsg: Message = { from: "user", text: prompt };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const botMsg: Message = {
        from: "bot",
        text: stripMarkdown(data.message) || "⚠️ No response",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Failed to reach server" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll to latest message
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-gray-400">
      <header className="p-4 bg-black text-white text-xl font-semibold">
        ChatBot
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-4 overflow-y-auto">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-3 p-3 rounded-xl max-w-[40%] ${
              m.from === "user"
                ? "ml-auto bg-blue-500 text-white"
                : "bg-gray-200 text-gray-900"
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && <div className="text-gray-500">🤖 Typing...</div>}
        <div ref={scrollRef} />
      </ScrollArea>

      {/* Input Bar */}
      <div className="p-4 flex gap-2 border-t bg-white">
        <Input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <Button onClick={sendMessage} disabled={loading}>
          Send
        </Button>
      </div>
    </div>
  );
}

export default App;
