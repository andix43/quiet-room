import type { Repo } from "./types";
import { idbImages } from "@/lib/imageStore";

/** One object URL per key, kept alive until the image is deleted. */
const objectUrls = new Map<string, string>();
import type {
  DopamineMenuItem,
  Note,
  Preset,
  SessionLog,
  Task,
  TaskStep,
} from "@/lib/types";

const NS = "nd-companion";
const LOCAL_USER = "local-user";

function read<T>(table: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${NS}:${table}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(table: string, value: T): void {
  localStorage.setItem(`${NS}:${table}`, JSON.stringify(value));
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/** Browser-only store. Same shape as the Supabase tables, so swapping is lossless. */
export const localRepo: Repo = {
  currentUserId: () => LOCAL_USER,

  async listTasks() {
    return read<Task[]>("tasks", []).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  async createTask({ title, contextNote, steps }) {
    const task: Task = {
      id: uid(),
      user_id: LOCAL_USER,
      title,
      context_note: contextNote?.trim() ? contextNote.trim() : null,
      created_at: new Date().toISOString(),
      completed_at: null,
    };
    write("tasks", [...read<Task[]>("tasks", []), task]);
    const allSteps = read<TaskStep[]>("task_steps", []);
    steps
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((content, i) => {
        allSteps.push({ id: uid(), task_id: task.id, content, order_index: i, completed: false });
      });
    write("task_steps", allSteps);
    return task;
  },
  async updateTask(id, patch) {
    write(
      "tasks",
      read<Task[]>("tasks", []).map((t) => (t.id === id ? { ...t, ...patch } : t)),
    );
  },
  async deleteTask(id) {
    write("tasks", read<Task[]>("tasks", []).filter((t) => t.id !== id));
    write("task_steps", read<TaskStep[]>("task_steps", []).filter((s) => s.task_id !== id));
  },

  async listSteps(taskId) {
    return read<TaskStep[]>("task_steps", [])
      .filter((s) => s.task_id === taskId)
      .sort((a, b) => a.order_index - b.order_index);
  },
  async addStep(taskId, content) {
    const all = read<TaskStep[]>("task_steps", []);
    const order = all.filter((s) => s.task_id === taskId).length;
    const step: TaskStep = { id: uid(), task_id: taskId, content, order_index: order, completed: false };
    write("task_steps", [...all, step]);
    return step;
  },
  async setStepCompleted(stepId, completed) {
    write(
      "task_steps",
      read<TaskStep[]>("task_steps", []).map((s) => (s.id === stepId ? { ...s, completed } : s)),
    );
  },
  async deleteStep(stepId) {
    write("task_steps", read<TaskStep[]>("task_steps", []).filter((s) => s.id !== stepId));
  },

  async listDopamineItems() {
    return read<DopamineMenuItem[]>("dopamine", []).sort((a, b) => a.order_index - b.order_index);
  },
  async addDopamineItem(label) {
    const all = read<DopamineMenuItem[]>("dopamine", []);
    const item: DopamineMenuItem = { id: uid(), user_id: LOCAL_USER, label, order_index: all.length };
    write("dopamine", [...all, item]);
    return item;
  },
  async deleteDopamineItem(id) {
    write("dopamine", read<DopamineMenuItem[]>("dopamine", []).filter((i) => i.id !== id));
  },

  async listPresets() {
    return read<Preset[]>("presets", []);
  },
  async createPreset({ name, enabledFeatureIds, featureConfigs, layout, appearance }) {
    const preset: Preset = {
      id: uid(),
      user_id: LOCAL_USER,
      name,
      enabled_feature_ids: enabledFeatureIds,
      feature_configs: featureConfigs,
      layout: layout ?? null,
      appearance: appearance ?? null,
      created_at: new Date().toISOString(),
    };
    write("presets", [...read<Preset[]>("presets", []), preset]);
    return preset;
  },
  async deletePreset(id) {
    write("presets", read<Preset[]>("presets", []).filter((p) => p.id !== id));
  },

  async getNote() {
    return read<Note | null>("note", null);
  },
  async saveNote(content) {
    write<Note>("note", {
      id: "local-note",
      user_id: LOCAL_USER,
      content,
      updated_at: new Date().toISOString(),
    });
  },

  async startSession({ presetId, taskId }) {
    const log: SessionLog = {
      id: uid(),
      user_id: LOCAL_USER,
      preset_id: presetId ?? null,
      task_id: taskId ?? null,
      started_at: new Date().toISOString(),
      ended_at: null,
      felt_rating: null,
      note: null,
    };
    write("session_logs", [log, ...read<SessionLog[]>("session_logs", [])]);
    return log;
  },
  async endSession(id, { feltRating, note }) {
    write(
      "session_logs",
      read<SessionLog[]>("session_logs", []).map((l) =>
        l.id === id
          ? { ...l, ended_at: new Date().toISOString(), felt_rating: feltRating ?? null, note: note ?? null }
          : l,
      ),
    );
  },
  async listSessionLogs(limit = 30) {
    return read<SessionLog[]>("session_logs", []).slice(0, limit);
  },

  publicAudioUrl(path) {
    return `/audio/${path}`;
  },

  async putImage(key, blob) {
    await idbImages.put(key, blob);
  },
  async imageUrl(key) {
    const cached = objectUrls.get(key);
    if (cached) return cached;
    const blob = await idbImages.get(key);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    objectUrls.set(key, url);
    return url;
  },
  async deleteImage(key) {
    const cached = objectUrls.get(key);
    if (cached) {
      URL.revokeObjectURL(cached);
      objectUrls.delete(key);
    }
    await idbImages.delete(key);
  },
};
