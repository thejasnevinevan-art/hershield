import { createActor } from "@/backend";
import type { EmergencyContact } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUpsertProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      emergencyContact,
    }: {
      name: string;
      emergencyContact: EmergencyContact | null;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.upsertProfile(name, emergencyContact);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useAddTrustedContactMutation() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, phone }: { name: string; phone: string }) => {
      if (!actor) throw new Error("Actor not ready");
      // Generate an anonymous principal for the new contact entry.
      // In production this would be the contact's real principal.
      const { Principal } = await import("@icp-sdk/core/principal");
      const contact = {
        userId: Principal.anonymous(),
        name,
        phone,
      };
      return actor.addTrustedContact(contact);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["trusted-contacts"] });
    },
  });
}

export function useRemoveTrustedContactMutation() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (contactUserIdText: string) => {
      if (!actor) throw new Error("Actor not ready");
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.removeTrustedContact(Principal.fromText(contactUserIdText));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["trusted-contacts"] });
    },
  });
}
