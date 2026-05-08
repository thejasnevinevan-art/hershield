import ConfirmDialog from "@/components/ConfirmDialog";
import PageHeader from "@/components/PageHeader";
import { useProfile } from "@/hooks/use-profile";
import { CyclePhase } from "@/hooks/useHealthQueries";
import {
  useGetDailyPrediction,
  useListCycleEntries,
} from "@/hooks/useHealthQueries";
import { useListCheckIns } from "@/hooks/useSafetyQueries";
import type { ActiveTab, EmotionType } from "@/types";
import {
  Activity,
  Bell,
  BellOff,
  BookOpen,
  ChevronRight,
  Droplets,
  Lock,
  Phone,
  Sparkles,
  Sun,
  Wind,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// ── Mood quick-log config ───────────────────────────────────────────────────────────────────
const MOODS: { emotion: EmotionType; emoji: string; label: string }[] = [
  { emotion: "happy", emoji: "😊", label: "Happy" },
  { emotion: "sad", emoji: "😢", label: "Sad" },
  { emotion: "anxious", emoji: "😰", label: "Anxious" },
  { emotion: "calm", emoji: "😌", label: "Calm" },
  { emotion: "energetic", emoji: "\u26a1", label: "Energetic" },
];

// ── Cycle phase config ───────────────────────────────────────────
const PHASE_META: Record<
  CyclePhase,
  { icon: React.ReactNode; color: string; description: string; tip: string }
> = {
  menstrual: {
    icon: <Droplets size={18} className="text-primary" />,
    color: "text-primary",
    description: "Rest & restore",
    tip: "Low energy is normal - be gentle with yourself.",
  },
  follicular: {
    icon: <Sun size={18} className="text-accent" />,
    color: "text-accent",
    description: "Rising energy",
    tip: "Great time for new projects and social connections.",
  },
  ovulatory: {
    icon: <Sparkles size={18} className="text-yellow-400" />,
    color: "text-yellow-400",
    description: "Peak vitality",
    tip: "You're at your most communicative - use it!",
  },
  luteal: {
    icon: <Wind size={18} className="text-violet-400" />,
    color: "text-violet-400",
    description: "Wind down",
    tip: "Honor the need to slow down and reflect.",
  },
};

// ── Phase display helpers ────────────────────────────────────────────────────────────
const CYCLE_SEGMENTS_DEFAULT: { phase: CyclePhase; days: number }[] = [
  { phase: CyclePhase.menstrual, days: 5 },
  { phase: CyclePhase.follicular, days: 8 },
  { phase: CyclePhase.ovulatory, days: 3 },
  { phase: CyclePhase.luteal, days: 12 },
];
const PHASE_COLORS: Record<CyclePhase, string> = {
  menstrual: "bg-primary",
  follicular: "bg-primary/40",
  ovulatory: "bg-accent",
  luteal: "bg-violet-400/60",
};
const ACTIVE_PHASE_COLORS: Record<CyclePhase, string> = {
  menstrual: "bg-primary",
  follicular: "bg-accent",
  ovulatory: "bg-yellow-400",
  luteal: "bg-violet-400",
};

const JOURNAL_PREVIEW = {
  title: "Morning reflections",
  emotionTag: "calm",
  preview:
    "Today felt grounded after morning meditation. Took a solo walk through the park - noticing small moments of joy more frequently this week.",
};

// ── Energy level by phase ────────────────────────────────────────────────────────────────
const PHASE_ENERGY: Record<CyclePhase, number> = {
  menstrual: 38,
  follicular: 72,
  ovulatory: 90,
  luteal: 55,
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatClock(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// ── Props ────────────────────────────────────────────────────────────────────────────────
interface HomePageProps {
  setActiveTab: (tab: ActiveTab) => void;
}

// ── Component ────────────────────────────────────────────────────────────────────────────────
export default function HomePage({ setActiveTab }: HomePageProps) {
  const { data: profile } = useProfile();
  const [sosDialogOpen, setSosDialogOpen] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [loggedMood, setLoggedMood] = useState<EmotionType | null>(null);
  const [now, setNow] = useState(() => new Date());

  // Backend queries
  const { data: cycleEntries } = useListCycleEntries();
  const todayTs = BigInt(new Date().setHours(0, 0, 0, 0));
  const { data: dailyPrediction } = useGetDailyPrediction(todayTs);
  const { data: checkIns } = useListCheckIns();

  // Derive cycle phase from latest entry
  const latestCycle = cycleEntries
    ?.slice()
    .sort((a, b) => Number(b.startDate - a.startDate))[0];
  const cyclePhase: CyclePhase = latestCycle?.currentPhase ?? CyclePhase.luteal;
  const daysSincePeriodStart = latestCycle
    ? Math.floor((Date.now() - Number(latestCycle.startDate)) / 86400000)
    : 18;
  const cycleLengthDays = latestCycle ? Number(latestCycle.cycleLength) : 28;
  const daysIntoPhase = Math.max(
    1,
    daysSincePeriodStart % Math.floor(cycleLengthDays / 4),
  );

  const energyLevel = PHASE_ENERGY[cyclePhase];

  const aiRecommendation =
    dailyPrediction ??
    "Take care of yourself today. Listen to your body and rest when needed.";

  const pendingCheckIn = checkIns
    ?.filter((ci) => ci.status === "pending")
    .sort((a, b) => Number(a.scheduledAt - b.scheduledAt))[0];
  const nextCheckInMinutes = pendingCheckIn
    ? Math.max(
        0,
        Math.floor((Number(pendingCheckIn.scheduledAt) - Date.now()) / 60000),
      )
    : 0;

  // Live clock ticker
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  function handleSosConfirm() {
    setSosActive(true);
    toast.success("🚨 SOS sent to your emergency contacts!", {
      duration: 6000,
    });
    setTimeout(() => setSosActive(false), 4000);
  }

  function handleMoodLog(emotion: EmotionType) {
    setLoggedMood(emotion);
    const found = MOODS.find((m) => m.emotion === emotion);
    toast.success(
      `Mood logged: ${found?.label ?? emotion} ${found?.emoji ?? ""}`,
      {
        duration: 3000,
      },
    );
  }

  const phase = PHASE_META[cyclePhase];
  const greeting = profile?.name
    ? `Hi, ${profile.name} \u2746`
    : "Welcome back \u2746";

  return (
    <div className="flex flex-col" data-ocid="home.page">
      {/* Header */}
      <PageHeader
        title="HerShield"
        action={
          <div className="text-right">
            <p className="font-display font-bold text-xl text-foreground tabular-nums leading-none">
              {formatClock(now)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {formatDate(now)}
            </p>
          </div>
        }
      />

      <div className="px-4 pt-4 pb-6 space-y-4">
        {/* Greeting */}
        <div data-ocid="home.greeting">
          <p className="text-muted-foreground text-sm">{greeting}</p>
          <h2 className="font-display font-bold text-2xl text-foreground leading-tight">
            How are you today?
          </h2>
        </div>

        {/* ── SOS Button ────────────────────────────────────────────────────────────────── */}
        <div
          className="w-full rounded-2xl bg-destructive/10 border border-destructive/30 p-4 flex flex-col items-center gap-3"
          data-ocid="home.sos_section"
        >
          <button
            type="button"
            onClick={() => setSosDialogOpen(true)}
            data-ocid="home.sos_button"
            aria-label="Trigger SOS emergency alert"
            className={[
              "relative w-full max-w-xs h-20 rounded-2xl font-display font-bold text-xl tracking-widest",
              "flex items-center justify-center gap-3 transition-smooth focus-visible:ring-4 focus-visible:ring-destructive/50",
              sosActive
                ? "bg-destructive text-destructive-foreground shadow-[0_0_40px_hsl(var(--destructive)/0.7)] scale-95"
                : "bg-destructive text-destructive-foreground shadow-[0_0_24px_hsl(var(--destructive)/0.4)] hover:shadow-[0_0_40px_hsl(var(--destructive)/0.65)] active:scale-95",
            ].join(" ")}
          >
            {/* Outer pulse ring */}
            <span
              className="absolute -inset-1.5 rounded-2xl border-2 border-destructive/50 animate-pulse"
              aria-hidden="true"
            />
            <Phone
              size={26}
              className="text-destructive-foreground fill-destructive-foreground/20"
            />
            <span>SOS</span>
          </button>
          <p className="text-xs text-muted-foreground text-center">
            Tap to alert emergency contacts with your location
          </p>
        </div>

        {/* ── Mood Quick-Log ──────────────────────────────────────────────────────────────── */}
        <div
          className="bg-card border border-border rounded-2xl p-4"
          data-ocid="home.mood_log_section"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="font-display font-semibold text-sm text-foreground">
              Today's mood
            </p>
            {loggedMood && (
              <span className="text-[10px] text-primary font-medium px-2 py-0.5 rounded-full bg-primary/10">
                Logged \u2713
              </span>
            )}
          </div>
          <div className="flex justify-between gap-1">
            {MOODS.map((m) => (
              <button
                key={m.emotion}
                type="button"
                onClick={() => handleMoodLog(m.emotion)}
                data-ocid={`home.mood_button.${m.emotion}`}
                aria-label={`Log mood: ${m.label}`}
                className={[
                  "flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl transition-smooth text-center",
                  "focus-visible:ring-2 focus-visible:ring-primary/50 min-h-[60px]",
                  loggedMood === m.emotion
                    ? "bg-primary/20 ring-1 ring-primary/50"
                    : "hover:bg-muted active:bg-muted/80",
                ].join(" ")}
              >
                <span className="text-2xl leading-none" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="text-[10px] text-muted-foreground font-medium">
                  {m.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Cycle Phase Card ──────────────────────────────────────────────────────────────── */}
        <button
          type="button"
          className="w-full text-left bg-card border border-border rounded-2xl p-4 hover:border-primary/40 transition-smooth focus-visible:ring-2 focus-visible:ring-primary/50"
          onClick={() => setActiveTab("health")}
          data-ocid="home.cycle_card"
          aria-label="Open cycle tracker"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {phase.icon}
              <div>
                <p className="font-display font-semibold text-sm text-foreground capitalize">
                  {cyclePhase} phase
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Day {daysSincePeriodStart} &middot; {daysIntoPhase}d in phase
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-muted-foreground" />
          </div>

          {/* Phase progress bar */}
          <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden mb-2">
            {CYCLE_SEGMENTS_DEFAULT.map((seg) => (
              <div
                key={seg.phase}
                className={[
                  "h-full rounded-full transition-smooth",
                  seg.phase === cyclePhase
                    ? ACTIVE_PHASE_COLORS[seg.phase]
                    : PHASE_COLORS[seg.phase],
                ].join(" ")}
                style={{ flex: seg.days }}
                title={`${seg.phase}: ${seg.days} days`}
              />
            ))}
          </div>

          <p className={`text-xs font-medium ${phase.color}`}>{phase.tip}</p>
        </button>

        {/* ── Energy & AI Recommendation ──────────────────────────────────────────────────────────────── */}
        <div
          className="bg-card border border-border rounded-2xl p-4"
          data-ocid="home.energy_card"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-accent" />
              <p className="font-display font-semibold text-sm text-foreground">
                Today's energy
              </p>
            </div>
            <span className="text-xs font-bold text-accent">
              {energyLevel}%
            </span>
          </div>

          {/* Energy bar */}
          <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-smooth"
              style={{ width: `${energyLevel}%` }}
              role="progressbar"
              tabIndex={0}
              aria-valuenow={energyLevel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Energy level: ${energyLevel}%`}
            />
          </div>

          <div className="flex items-start gap-2">
            <Sparkles size={14} className="text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {aiRecommendation}
            </p>
          </div>
        </div>

        {/* ── Check-in Reminder ────────────────────────────────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-3"
          data-ocid="home.checkin_badge"
        >
          {nextCheckInMinutes > 0 ? (
            <>
              <div className="h-8 w-8 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                <Bell size={16} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  Next check-in in{" "}
                  <span className="text-primary">{nextCheckInMinutes} min</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Auto-alert if you don't respond
                </p>
              </div>
              <Activity size={14} className="text-primary shrink-0" />
            </>
          ) : (
            <>
              <div className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <BellOff size={16} className="text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground flex-1">
                No check-in scheduled
              </p>
            </>
          )}
        </div>

        {/* ── Journal Preview ──────────────────────────────────────────────────────────────────────────────── */}
        <button
          type="button"
          className="w-full text-left bg-card border border-border rounded-2xl p-4 hover:border-primary/40 transition-smooth focus-visible:ring-2 focus-visible:ring-primary/50"
          onClick={() => setActiveTab("journal")}
          data-ocid="home.journal_card"
          aria-label="Open journal"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-primary" />
              <p className="font-display font-semibold text-sm text-foreground">
                Encrypted Journal
              </p>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Lock size={11} />
              <span className="text-[10px]">encrypted</span>
            </div>
          </div>

          {JOURNAL_PREVIEW ? (
            <>
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-xs font-semibold text-foreground">
                  {JOURNAL_PREVIEW.title}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
                  {JOURNAL_PREVIEW.emotionTag}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {JOURNAL_PREVIEW.preview}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Start capturing your thoughts privately.
            </p>
          )}

          <span className="mt-3 text-xs text-primary font-medium flex items-center gap-1">
            Write a new entry &rarr;
          </span>
        </button>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>

      {/* SOS Confirmation Dialog */}
      <ConfirmDialog
        open={sosDialogOpen}
        onOpenChange={setSosDialogOpen}
        title="Send SOS Alert?"
        description="This will immediately notify your emergency contacts with your current location. Only use in genuine emergencies."
        confirmLabel="Send SOS Now"
        onConfirm={handleSosConfirm}
        destructive
      />
    </div>
  );
}
