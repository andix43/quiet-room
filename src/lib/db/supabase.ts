import { supabase } from "@/lib/supabase";
import type { Repo } from "./types";
import type {
  DopamineMenuItem,
  Note,
  Preset,
  SessionLog,
  Task,
  TaskStep,
} from "@/lib/types";

let cachedUserId = "";
export function setCachedUserId(id: string) {
  cachedUserId = id;
}

function client() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

function unwrap<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

export const supabaseRepo: Repo = {
  currentUserId: () => cachedUserId,

  async listTasks() {
    return unwrap<Task[]>(
      await client().from("tasks").select("*").order("created_at", { ascending: false }),
    );
  },
  async createTask({ title, contextNote, steps }) {
    const task = unwrap<Task>(
      await client()
        .from("tasks")
        .insert({ user_id: cachedUserId, title, context_note: contextNote?.trim() || null })
        .select()
        .single(),
    );
    const rows = steps
      .map((s) => s.trim())
      .filter(Boolean)
      .map((content, i) => ({ task_id: task.id, content, order_index: i }));
    if (rows.length) unwrap(await client().from("task_steps").insert(rows).select());
    return task;
  },
  async updateTask(id, patch) {
    unwrap(await client().from("tasks").update(patch).eq("id", id).select());
  },
  async deleteTask(id) {
    unwrap(await client().from("tasks").delete().eq("id", id).select());
  },

  async listSteps(taskId) {
    return unwrap<TaskStep[]>(
      await client().from("task_steps").select("*").eq("task_id", taskId).order("order_index"),
    );
  },
  async addStep(taskId, content) {
    const existing = await this.listSteps(taskId);
    return unwrap<TaskStep>(
      await client()
        .from("task_steps")
        .insert({ task_id: taskId, content, order_index: existing.length })
        .select()
        .single(),
    );
  },
  async setStepCompleted(stepId, completed) {
    unwrap(await client().from("task_steps").update({ completed }).eq("id", stepId).select());
  },
  async deleteStep(stepId) {
    unwrap(await client().from("task_steps").delete().eq("id", stepId).select());
  },

  async listDopamineItems() {
    return unwrap<DopamineMenuItem[]>(
      await client().from("dopamine_menu_items").select("*").order("order_index"),
    );
  },
  async addDopamineItem(label) {
    const all = await this.listDopamineItems();
    return unwrap<DopamineMenuItem>(
      await client()
        .from("dopamine_menu_items")
        .insert({ user_id: cachedUserId, label, order_index: all.length })
        .select()
        .single(),
    );
  },
  async deleteDopamineItem(id) {
    unwrap(await client().from("dopamine_menu_items").delete().eq("id", id).select());
  },

  async listPresets() {
    return unwrap<Preset[]>(
      await client().from("presets").select("*").order("created_at", { ascending: false }),
    );
  },
  async createPreset({ name, enabledFeatureIds, featureConfigs, layout, appearance }) {
    return unwrap<Preset>(
      await client()
        .from("presets")
        .insert({
          user_id: cachedUserId,
          name,
          enabled_feature_ids: enabledFeatureIds,
          feature_configs: featureConfigs,
          layout: layout ?? null,
          appearance: appearance ?? null,
        })
        .select()
        .single(),
    );
  },
  async deletePreset(id) {
    unwrap(await client().from("presets").delete().eq("id", id).select());
  },

  async getNote() {
    const { data, error } = await client().from("notes").select("*").maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Note) ?? null;
  },
  async saveNote(content) {
    unwrap(
      await client()
        .from("notes")
        .upsert({ user_id: cachedUserId, content, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
        .select(),
    );
  },

  async startSession({ presetId, taskId }) {
    return unwrap<SessionLog>(
      await client()
        .from("session_logs")
        .insert({
          user_id: cachedUserId,
          preset_id: presetId ?? null,
          task_id: taskId ?? null,
          started_at: new Date().toISOString(),
        })
        .select()
        .single(),
    );
  },
  async endSession(id, { feltRating, note }) {
    unwrap(
      await client()
        .from("session_logs")
        .update({ ended_at: new Date().toISOString(), felt_rating: feltRating ?? null, note: note ?? null })
        .eq("id", id)
        .select(),
    );
  },
  async listSessionLogs(limit = 30) {
    return unwrap<SessionLog[]>(
      await client()
        .from("session_logs")
        .select("*")
        .order("started_at", { ascending: false })
        .limit(limit),
    );
  },

  publicAudioUrl(path) {
    return client().storage.from("ambient").getPublicUrl(path).data.publicUrl;
  },

  async putImage(key, blob) {
    const { error } = await client()
      .storage.from("backgrounds")
      .upload(`${cachedUserId}/${key}.jpg`, blob, { upsert: true, contentType: "image/jpeg" });
    if (error) throw new Error(error.message);
  },
  async imageUrl(key) {
    // Private bucket: backgrounds are personal, so links are signed rather than public.
    const { data } = await client()
      .storage.from("backgrounds")
      .createSignedUrl(`${cachedUserId}/${key}.jpg`, 60 * 60 * 24 * 7);
    return data?.signedUrl ?? null;
  },
  async deleteImage(key) {
    await client().storage.from("backgrounds").remove([`${cachedUserId}/${key}.jpg`]);
  },
};
