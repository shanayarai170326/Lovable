import { useCallback, useEffect, useRef, useState } from "react";

type SR = any;

declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export function isSpeechSupported() {
  if (typeof window === "undefined") return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function useSpeech(lang: "en" | "hi" = "en") {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SR | null>(null);
  const onResultRef = useRef<((text: string) => void) | null>(null);

  useEffect(() => {
    return () => {
      try { recRef.current?.stop(); } catch {
        // SpeechRecognition may already be stopped during cleanup.
      }
    };
  }, []);

  const start = useCallback((onResult: (text: string) => void) => {
    setError(null);
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setError("Voice input not supported in this browser. Try Chrome.");
      return;
    }
    onResultRef.current = onResult;
    const rec: SR = new Ctor();
    rec.lang = lang === "hi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => {
      const text = e.results?.[0]?.[0]?.transcript ?? "";
      if (text && onResultRef.current) onResultRef.current(text.trim());
    };
    rec.onerror = (e: any) => {
      setError(e?.error || "Mic error");
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [lang]);

  const stop = useCallback(() => {
    try { recRef.current?.stop(); } catch {
      // SpeechRecognition may already be stopped.
    }
    setListening(false);
  }, []);

  return { listening, error, start, stop, supported: isSpeechSupported() };
}
