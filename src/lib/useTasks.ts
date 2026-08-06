import { useCallback, useEffect, useState } from "react";
import { repo } from "@/lib/db";
import { useAppStore } from "@/store/useAppStore";
import type { Task, TaskStep } from "@/lib/types";

/** Task list + creation. Shared by task chunking and the task picker. */
export function useTasks() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setTasks(await repo.listTasks());
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataVersion]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { tasks, loading, refresh };
}

/** The task currently being worked on, plus its steps. */
export function useActiveTask() {
  const activeTaskId = useAppStore((s) => s.activeTaskId);
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpData = useAppStore((s) => s.bumpData);
  const [task, setTask] = useState<Task | null>(null);
  const [steps, setSteps] = useState<TaskStep[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!activeTaskId) {
      setTask(null);
      setSteps([]);
      return;
    }
    setLoading(true);
    try {
      const all = await repo.listTasks();
      setTask(all.find((t) => t.id === activeTaskId) ?? null);
      setSteps(await repo.listSteps(activeTaskId));
    } finally {
      setLoading(false);
    }
  }, [activeTaskId, dataVersion]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const currentStep = steps.find((s) => !s.completed) ?? null;

  const completeStep = useCallback(
    async (stepId: string) => {
      await repo.setStepCompleted(stepId, true);
      bumpData();
    },
    [bumpData],
  );

  const uncompleteStep = useCallback(
    async (stepId: string) => {
      await repo.setStepCompleted(stepId, false);
      bumpData();
    },
    [bumpData],
  );

  return { task, steps, currentStep, loading, refresh, completeStep, uncompleteStep };
}
