"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AssistantChat } from "@/components/assistant/assistant-chat";
import { ASSISTANT_OPEN_EVENT } from "@/components/assistant/assistant-launcher";

export function AssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const hidden =
    pathname === "/assistant" ||
    ["/login", "/signup", "/forgot-password", "/reset-password"].some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    );

  useEffect(() => {
    function handleOpen(event: Event) {
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      setPrompt(detail?.prompt ?? "");
      setOpen(true);
    }

    window.addEventListener(ASSISTANT_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(ASSISTANT_OPEN_EVENT, handleOpen);
  }, []);

  if (hidden) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger
        aria-label="Open JobHunter AI assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-blue-400/80 via-blue-600/80 to-indigo-700/85 text-white shadow-xl shadow-blue-950/50 backdrop-blur-2xl transition hover:scale-105 hover:border-white/45 hover:from-blue-300/90 hover:to-indigo-600/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
      >
        <Bot className="size-6" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        keepMounted
        className="flex h-[min(92dvh,50rem)] min-h-0 flex-col gap-0 overflow-hidden border border-[var(--app-border)] bg-[var(--app-surface)] p-2 text-[var(--app-text)] shadow-2xl shadow-blue-950/40 backdrop-blur-2xl sm:max-w-xl sm:p-3"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>JobHunter AI assistant</DialogTitle>
          <DialogDescription>
            Ask for product help or career guidance. Your message and current
            page context are sent to JobHunter&apos;s AI provider when you
            submit them; saved career information is included only if you
            choose to share it.
          </DialogDescription>
        </DialogHeader>
        <AssistantChat
          key={prompt}
          initialPrompt={prompt}
          compact
          className="h-full max-h-full min-h-0 border-0"
        />
      </DialogContent>
    </Dialog>
  );
}
