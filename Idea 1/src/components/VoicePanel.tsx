import { Mic, Loader2, MicOff } from "lucide-react";
import { useSpeech } from "@/lib/useSpeech";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  onResult: (text: string) => void;
  cta: string;
  example: string;
  heardText?: string | null;
  statusText?: string | null;
  className?: string;
};

export function VoicePanel({ onResult, cta, example, heardText, statusText, className }: Props) {
  const { lang } = useI18n();
  const { listening, start, stop, supported, error } = useSpeech(lang);

  if (!supported) {
    return (
      <div className={cn("rounded-2xl border border-border bg-secondary/40 p-3 text-xs text-muted-foreground flex items-center gap-2", className)}>
        <MicOff className="size-4" /> Voice input isn't supported in this browser. Try Chrome.
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border border-primary/20 bg-primary/5 p-3", className)}>
      <button
        type="button"
        onClick={() => (listening ? stop() : start(onResult))}
        className={cn(
          "w-full flex items-center gap-3 rounded-xl px-3 py-3 transition-colors",
          listening ? "bg-primary text-primary-foreground" : "bg-background hover:bg-secondary",
        )}
      >
        <span
          className={cn(
            "size-12 rounded-full grid place-items-center shrink-0",
            listening ? "bg-primary-foreground/15 animate-pulse" : "bg-primary text-primary-foreground",
          )}
        >
          {listening ? <Loader2 className="size-6 animate-spin" /> : <Mic className="size-6" />}
        </span>
        <span className="text-left min-w-0">
          <span className="block text-sm font-medium truncate">{cta}</span>
          <span className={cn("block text-[11px] truncate", listening ? "text-primary-foreground/80" : "text-muted-foreground")}>{example}</span>
        </span>
      </button>
      {(heardText || statusText || error) && (
        <div className="mt-2 text-[11px] space-y-1">
          {error && <div className="text-destructive">{error}</div>}
          {heardText && <div className="text-foreground/70 italic">“{heardText}”</div>}
          {statusText && <div className="text-primary font-medium">{statusText}</div>}
        </div>
      )}
    </div>
  );
}
