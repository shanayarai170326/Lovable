import { Mic, MicOff, Loader2 } from "lucide-react";
import { useSpeech } from "@/lib/useSpeech";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  onResult: (text: string) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  title?: string;
};

export function MicButton({ onResult, size = "sm", className, title }: Props) {
  const { lang } = useI18n();
  const { listening, start, stop, supported, error } = useSpeech(lang);

  if (!supported) return null;

  const sz = size === "lg" ? "size-11" : size === "md" ? "size-9" : "size-8";
  const icon = size === "lg" ? "size-5" : "size-4";

  return (
    <button
      type="button"
      aria-label={title || "Speak"}
      title={error || title || (listening ? "Listening…" : "Tap to speak")}
      onClick={() => (listening ? stop() : start(onResult))}
      className={cn(
        sz,
        "grid place-items-center rounded-full shrink-0 transition-colors",
        listening
          ? "bg-primary text-primary-foreground animate-pulse"
          : "bg-secondary text-foreground/70 hover:bg-secondary/70",
        className,
      )}
    >
      {listening ? <Loader2 className={cn(icon, "animate-spin")} /> : error ? <MicOff className={icon} /> : <Mic className={icon} />}
    </button>
  );
}
