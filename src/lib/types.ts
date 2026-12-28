export type PromptType = "memory" | "wish" | "note";

export interface NoteBase {
  id: string;
  sender_name: string;
  hide_author?: boolean;
  prompt_type: PromptType;
  sticker: string | null;
  position_x: number;
  position_y: number;
  rotation: number;
  is_published: boolean;
  created_at: string;
}

export interface NoteWithBody extends NoteBase {
  body: string;
}

export type DisplayNote = NoteBase & { body?: string };

export interface WallSummary {
  handle: string;
  is_public: boolean;
  accepting_notes: boolean;
  unlocked: boolean;
  unlock_at: string;
  note_count: number;
}

export interface DashboardPayload {
  user: {
    handle: string;
    is_public: boolean;
    accepting_notes: boolean;
    created_at: string;
  };
  unlocked: boolean;
  unlock_at: string;
  server_time: string;
  notes: DisplayNote[];
}

export interface AdminStats {
  totalUsers: number;
  publicWalls: number;
  privateWalls: number;
  activeWalls: number;
  totalNotes: number;
  byPromptType: {
    memory: number;
    wish: number;
    note: number;
  };
}

export const STICKERS = [
  "✨",
  "🥂",
  "🌙",
  "💛",
  "⭐",
  "🎆",
  "🕊️",
  "🍀",
  "🎵",
  "❄️",
  "🕯️",
  "🗝️",
] as const;

export const PROMPT_META: Record<
  PromptType,
  { label: string; shortLabel: string; placeholder: string; hint: string }
> = {
  memory: {
    label: "2026 memory",
    shortLabel: "Memory",
    placeholder: "A night, laugh, or moment from 2026 I won't forget...",
    hint: "Sealed until midnight",
  },
  wish: {
    label: "2027 wish",
    shortLabel: "Wish",
    placeholder: "Something warm I hope finds you in 2027...",
    hint: "For the new year",
  },
  note: {
    label: "just a note",
    shortLabel: "Note",
    placeholder: "A quick honest note before the clock strikes twelve...",
    hint: "From me to you",
  },
};
