// Domain types shared across features. Mirrors the Supabase schema 1:1.

export interface Task {
  id: string;
  user_id: string;
  title: string;
  context_note: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface TaskStep {
  id: string;
  task_id: string;
  content: string;
  order_index: number;
  completed: boolean;
}

export interface DopamineMenuItem {
  id: string;
  user_id: string;
  label: string;
  order_index: number;
}

export interface Preset {
  id: string;
  user_id: string;
  name: string;
  enabled_feature_ids: string[];
  feature_configs: Record<string, unknown>;
  /** Board geometry, stored as react-grid-layout items. Cast on read. */
  layout: unknown;
  /** { widgetStyles, boardStyle } — colours and photo keys. */
  appearance: unknown;
  created_at: string;
}

export interface SessionLog {
  id: string;
  user_id: string;
  preset_id: string | null;
  task_id: string | null;
  started_at: string;
  ended_at: string | null;
  felt_rating: number | null;
  note: string | null;
}

export interface Note {
  id: string;
  user_id: string;
  content: string;
  updated_at: string;
}
