import { Toaster } from "@/components/ui/sonner";
import type { ActiveTab } from "@/types";
import { useState } from "react";
import BottomNav from "./BottomNav";

interface LayoutProps {
  children: (
    activeTab: ActiveTab,
    setActiveTab: (tab: ActiveTab) => void,
  ) => React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");

  return (
    <div className="min-h-screen bg-background flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen flex flex-col relative bg-background">
        {/* Main scrollable content area */}
        <main className="flex-1 overflow-y-auto pb-20">
          {children(activeTab, setActiveTab)}
        </main>

        {/* Fixed bottom navigation */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <Toaster position="top-center" richColors />
    </div>
  );
}
