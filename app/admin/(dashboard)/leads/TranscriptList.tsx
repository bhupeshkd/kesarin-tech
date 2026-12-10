import type { AssistantMessageRow } from "@/lib/supabase/types";

function formatTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

/**
 * Full visitor ↔ assistant transcript for one chat, oldest first.
 * Presentational only (no hooks) so both the client LeadRowCard and the
 * server-rendered orphan-chat cards can use it.
 */
export function TranscriptList({ messages }: { messages: AssistantMessageRow[] }) {
  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted">
        No messages saved for this conversation yet.
      </p>
    );
  }
  return (
    <div className="max-h-96 space-y-2.5 overflow-y-auto rounded-xl border border-line bg-surface px-4 py-3">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
        >
          <p
            className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
              m.role === "user"
                ? "rounded-br-md bg-accent text-white"
                : "rounded-bl-md border border-line bg-canvas text-ink"
            }`}
          >
            {m.text}
          </p>
          <p className="mt-0.5 px-1 text-[11px] text-muted">
            {m.role === "user" ? "Visitor" : "Assistant"} · {formatTime(m.created_at)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function transcriptPlainText(messages: AssistantMessageRow[]): string {
  return messages
    .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.text}`)
    .join("\n");
}
