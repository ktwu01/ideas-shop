import type { IdeaBrief, IdeaPlan } from "./schemas/idea";

export type Visibility = "private" | "shared" | "open";

export interface IdeaRow {
  id: string;
  user_id: string;
  title: string;
  brief: IdeaBrief;
  conversation_log: { role: string; content: string }[];
  ai_plan: IdeaPlan | null;
  visibility: Visibility;
  share_token: string;
  last_viewed_at: string;
  created_at: string;
}

// What we return to non-owners and in list views — no conversation_log
export interface IdeaPublic {
  id: string;
  title: string;
  brief: IdeaBrief;
  ai_plan: IdeaPlan | null;
  visibility: Visibility;
  share_token: string;
  created_at: string;
  last_viewed_at: string;
  creator_email: string | null;
}

// Minimal form for the public plaza
export interface PlazaItem {
  id: string;
  title: string;
  brief: Pick<IdeaBrief, "problem">;
  creator_email: string | null;
  created_at: string;
}

// Minimal form for the ideas list
export interface IdeaListItem {
  id: string;
  title: string;
  visibility: Visibility;
  created_at: string;
  last_viewed_at: string;
}
