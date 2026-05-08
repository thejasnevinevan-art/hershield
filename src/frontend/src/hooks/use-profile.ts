import { createActor } from "@/backend";
import type { ProfileView } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function useProfile() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<ProfileView | null>({
    queryKey: ["profile"],
    queryFn: async () => {
      if (!actor) return null;
      const result = await actor.getMyProfile();
      if (!result) return null;
      // Adapt backend ProfileView (Principal userId) to frontend ProfileView (string)
      return {
        id: result.id.toText(),
        name: result.name,
        emergencyContact: result.emergencyContact ?? null,
        trustedContacts: result.trustedContacts.map((tc) => ({
          userId: tc.userId.toText(),
          name: tc.name,
          phone: tc.phone,
        })),
      } satisfies ProfileView;
    },
    enabled: !!actor && !isFetching,
  });
}
