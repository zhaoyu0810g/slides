import { memo } from "react";

export const SpeakerNotes = memo<{ note: string }>(({ note }) => (
  <div className="shrink-0 border-t border-border px-4 py-3 bg-background">
    {note ? (
      <p className="text-sm text-foreground whitespace-pre-wrap">{note}</p>
    ) : (
      <p className="text-sm text-muted-foreground italic">
        Enter your presentation speaker notes
      </p>
    )}
  </div>
));
SpeakerNotes.displayName = "SpeakerNotes";
