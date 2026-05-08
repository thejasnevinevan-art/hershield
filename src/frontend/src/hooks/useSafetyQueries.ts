import { createActor } from "@/backend";
import type { LocationSnapshot, RiskLevel } from "@/backend.d";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useListSosEvents() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["sos-events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listSosEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTriggerSos() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (location: LocationSnapshot | null) => {
      if (!actor) throw new Error("Not connected");
      return actor.triggerSos(location);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sos-events"] }),
  });
}

export function useResolveSos() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sosId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.resolveSos(sosId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sos-events"] }),
  });
}

export function useListCheckIns() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["checkins"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCheckIns();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useScheduleCheckIn() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      scheduledAt,
      location,
    }: {
      scheduledAt: bigint;
      location: LocationSnapshot | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.scheduleCheckIn(scheduledAt, location);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checkins"] }),
  });
}

export function useConfirmCheckIn() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (checkInId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.confirmCheckIn(checkInId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checkins"] }),
  });
}

export function useRecentLocations() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["recent-locations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentLocations(BigInt(7));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddLocationSnapshot() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (snap: LocationSnapshot) => {
      if (!actor) throw new Error("Not connected");
      return actor.addLocationSnapshot(snap.lat, snap.lng, snap.timestamp);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recent-locations"] }),
  });
}

export function useListRiskZones() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["risk-zones"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listRiskZones();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddRiskZone() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      name: string;
      centerLat: number;
      centerLng: number;
      radiusMeters: number;
      riskLevel: RiskLevel;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addRiskZone(
        args.name,
        args.centerLat,
        args.centerLng,
        args.radiusMeters,
        args.riskLevel,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["risk-zones"] }),
  });
}

export function useRemoveRiskZone() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (zoneId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeRiskZone(zoneId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["risk-zones"] }),
  });
}

export function useListTrustedContacts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["trusted-contacts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTrustedContacts();
    },
    enabled: !!actor && !isFetching,
  });
}
