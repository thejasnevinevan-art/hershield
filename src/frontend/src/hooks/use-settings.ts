import type { SettingsView } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

const SETTINGS_KEY = "hershield-settings";

function loadLocalSettings(): SettingsView {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) return JSON.parse(stored) as SettingsView;
  } catch {
    // ignore
  }
  return { id: "user-1", themePreference: "dark", disguisedMode: false };
}

function saveLocalSettings(s: SettingsView): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  // Apply theme to document
  if (s.themePreference === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function useSettings() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery<SettingsView>({
    queryKey: ["settings"],
    queryFn: async () => {
      const s = loadLocalSettings();
      saveLocalSettings(s);
      return s;
    },
    enabled: isAuthenticated,
  });

  const updateTheme = useMutation({
    mutationFn: async (theme: string) => {
      const current = loadLocalSettings();
      const updated = { ...current, themePreference: theme };
      saveLocalSettings(updated);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["settings"], updated);
    },
  });

  const toggleDisguisedMode = useMutation({
    mutationFn: async () => {
      const current = loadLocalSettings();
      const updated = { ...current, disguisedMode: !current.disguisedMode };
      saveLocalSettings(updated);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["settings"], updated);
    },
  });

  return {
    ...query,
    updateTheme,
    toggleDisguisedMode,
  };
}
