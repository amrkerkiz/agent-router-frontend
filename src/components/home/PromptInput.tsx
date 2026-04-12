import { useState, useRef, useCallback, KeyboardEvent } from "react";
import { ArrowUp, Loader2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

const suggestions = [
  "Implement a FastAPI endpoint for project search",
  "Review this pull request and find regression risks",
  "Debug why this service is crashing in production",
  "Design a secure auth flow for a React app and FastAPI backend",
  "Write a docker compose setup for postgres and redis",
  "Analyze these product metrics and recommend next steps",
];

interface PromptInputProps {
  onSubmit: (task: string) => void;
  isLoading?: boolean;
  onStop?: () => void;
}

export function PromptInput({ onSubmit, isLoading, onStop }: PromptInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSubmit(trimmed);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }, [value, isLoading, onSubmit]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="relative flex items-end rounded-lg border border-border bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ring-offset-background transition-shadow">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            handleInput();
          }}
          onKeyDown={handleKeyDown}
          aria-label="Task to route"
          placeholder="Describe a task — we’ll route it to the most relevant agent…"
          rows={1}
          className="flex-1 resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[44px] max-h-[200px]"
        />
        <div className="p-2">
          {isLoading && onStop ? (
            <Button
              size="icon"
              variant="ghost"
              onClick={onStop}
              className="h-8 w-8 rounded-lg"
              aria-label="Stop routing"
            >
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              size="icon"
              onClick={handleSubmit}
              disabled={isLoading || !value.trim()}
              className="h-8 w-8 rounded-lg"
              aria-label={isLoading ? "Routing task" : "Route task"}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setValue(s);
              textareaRef.current?.focus();
            }}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
