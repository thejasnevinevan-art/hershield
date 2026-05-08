import { createActor } from "@/backend";
import { CyclePhase, EmotionType } from "@/backend";
import type { CycleEntryView, MoodLog } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useListCycleEntries() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<CycleEntryView[]>({
    queryKey: ["cycleEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCycleEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCycleEntry() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      startDate,
      cycleLength,
      phase,
    }: {
      startDate: bigint;
      cycleLength: bigint;
      phase: CyclePhase;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addCycleEntry(startDate, cycleLength, phase);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cycleEntries"] }),
  });
}

export function useListMoodLogs() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<MoodLog[]>({
    queryKey: ["moodLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMoodLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddMoodLog() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      date,
      emotion,
      note,
    }: {
      date: bigint;
      emotion: EmotionType;
      note: string | null;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addMoodLog(date, emotion, note);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["moodLogs"] }),
  });
}

export function useGetDailyPrediction(date: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<string | null>({
    queryKey: ["dailyPrediction", date.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDailyPrediction(date);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPhaseRecommendation(phase: CyclePhase | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<string | null>({
    queryKey: ["phaseRecommendation", phase],
    queryFn: async () => {
      if (!actor || !phase) return null;
      return actor.getPhaseRecommendation(phase);
    },
    enabled: !!actor && !isFetching && !!phase,
  });
}

export { CyclePhase, EmotionType };
