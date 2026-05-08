import Layout from "@/components/Layout";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useAuth } from "@/hooks/use-auth";
import HealthPage from "@/pages/HealthPage";
import HomePage from "@/pages/HomePage";
import JournalPage from "@/pages/JournalPage";
import LoginPage from "@/pages/LoginPage";
import SafetyPage from "@/pages/SafetyPage";
import SettingsPage from "@/pages/SettingsPage";
import { useEffect } from "react";

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();

  // Apply dark mode on mount
  useEffect(() => {
    const stored = localStorage.getItem("hershield-settings");
    let theme = "dark";
    if (stored) {
      try {
        theme = (JSON.parse(stored) as { themePreference: string })
          .themePreference;
      } catch {
        // ignore
      }
    }
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner label="Authenticating…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Layout>
      {(activeTab, setActiveTab) => (
        <>
          {activeTab === "home" && <HomePage setActiveTab={setActiveTab} />}
          {activeTab === "safety" && <SafetyPage />}
          {activeTab === "health" && <HealthPage />}
          {activeTab === "journal" && <JournalPage />}
          {activeTab === "settings" && <SettingsPage />}
        </>
      )}
    </Layout>
  );
}
