import { useState } from "react";
import { Link } from "wouter";
import { Bot, Send, X, MessageCircle, Sparkles, Wrench } from "lucide-react";
import { useSendAiChatMessage } from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function AiChatbot() {
  const sessionId = getSessionId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Tell me your vehicle and goal, and I’ll suggest parts, services, or garage options from Fierce Rev.",
    },
  ]);
  const [recommendations, setRecommendations] = useState<Product[]>([]);

  const { mutate: sendMessage, isPending } = useSendAiChatMessage({
    mutation: {
      onSuccess: (response) => {
        setMessages((current) => [...current, { role: "assistant", content: response.reply }]);
        setRecommendations(response.recommendations);
      },
      onError: () => {
        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            content: "I’m having trouble reaching the assistant right now. Email fiercerevhub@gmail.com and we’ll help with parts, fitment, or garage/service routing.",
          },
        ]);
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || isPending) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setMessage("");
    sendMessage({
      data: {
        message: trimmed,
        sessionId,
        history: nextMessages.slice(-8),
      },
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-4 w-[calc(100vw-2.5rem)] max-w-md border border-white/10 bg-background shadow-2xl shadow-primary/20">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-primary text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display font-black uppercase tracking-wide text-white">Rev AI Assistant</div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Parts + garages</div>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-white">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="max-h-[52vh] space-y-3 overflow-y-auto p-4">
            {messages.map((entry, index) => (
              <div key={`${entry.role}-${index}`} className={entry.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={entry.role === "user" ? "max-w-[85%] bg-primary px-4 py-3 text-sm text-white" : "max-w-[85%] border border-white/10 bg-white/5 px-4 py-3 text-sm text-muted-foreground"}>
                  {entry.content}
                </div>
              </div>
            ))}
            {isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" /> Finding the right fit...
              </div>
            )}
            {recommendations.length > 0 && (
              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  <Wrench className="h-4 w-4 text-primary" /> Recommended options
                </div>
                {recommendations.slice(0, 4).map((product) => (
                  <Link key={product.id} href={`/products/${product.id}`} className="flex gap-3 border border-white/10 bg-black/30 p-2 transition-colors hover:border-primary/60">
                    <img src={product.imageUrl} alt={product.name} className="h-14 w-14 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-white">{product.name}</div>
                      <div className="text-xs text-muted-foreground">{product.categoryName}</div>
                      <div className="font-display text-sm font-bold text-primary">${product.price.toFixed(2)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-white/10 p-4">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about parts or garages..."
              className="rounded-none border-white/10 bg-black/50"
            />
            <Button type="submit" disabled={isPending || !message.trim()} className="rounded-none bg-primary text-white hover:bg-primary/90">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
      <Button onClick={() => setOpen((value) => !value)} className="h-14 w-14 rounded-full bg-primary text-white shadow-xl shadow-primary/30 hover:bg-primary/90">
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </Button>
    </div>
  );
}
