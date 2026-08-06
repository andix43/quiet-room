import type {
  DopamineMenuItem,
  Note,
  Preset,
  SessionLog,
  Task,
  TaskStep,
} from "@/lib/types";

/** The only surface features are allowed to touch for persistence. */
export interface Repo {
  currentUserId(): string;

  listTasks(): Promise<Task[]>;
  createTask(input: { title: string; contextNote?: string; steps: string[] }): Promise<Task>;
  updateTask(id: string, patch: Partial<Pick<Task, "title" | "context_note" | "completed_at">>): Promise<void>;
  deleteTask(id: string): Promise<void>;

  listSteps(taskId: string): Promise<TaskStep[]>;
  addStep(taskId: string, content: string): Promise<TaskStep>;
  setStepCompleted(stepId: string, completed: boolean): Promise<void>;
  deleteStep(stepId: string): Promise<void>;

  listDopamineItems(): Promise<DopamineMenuItem[]>;
  addDopamineItem(label: string): Promise<DopamineMenuItem>;
  deleteDopamineItem(id: string): Promise<void>;

  listPresets(): Promise<Preset[]>;
  createPreset(input: {
    name: string;
    enabledFeatureIds: string[];
    featureConfigs: Record<string, unknown>;
    layout: unknown;
    appearance: unknown;
  }): Promise<Preset>;
  deletePreset(id: string): Promise<void>;

  getNote(): Promise<Note | null>;
  saveNote(content: string): Promise<void>;

  startSession(input: { presetId?: string | null; taskId?: string | null }): Promise<SessionLog>;
  endSession(id: string, input: { feltRating?: number | null; note?: string | null }): Promise<void>;
  listSessionLogs(limit?: number): Promise<SessionLog[]>;

  publicAudioUrl(path: string): string;

  /** Background photos. Stored by key; the URL is resolved when it's needed. */
  putImage(key: string, blob: Blob): Promise<void>;
  imageUrl(key: string): Promise<string | null>;
  deleteImage(key: string): Promise<void>;
}
