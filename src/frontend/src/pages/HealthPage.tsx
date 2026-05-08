import type { CycleEntryView, MoodLog } from "@/backend";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CyclePhase,
  EmotionType,
  useAddCycleEntry,
  useAddMoodLog,
  useGetDailyPrediction,
  useGetPhaseRecommendation,
  useListCycleEntries,
  useListMoodLogs,
} from "@/hooks/useHealthQueries";
import {
  Activity,
  Brain,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flower2,
  Heart,
  Moon,
  Sparkles,
  Sun,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";

// ── Constants ────────────────────────────────────────────────────────────────

const PHASE_META: Record<
  CyclePhase,
  {
    label: string;
    icon: React.ReactNode;
    dotColor: string;
    bgColor: string;
    textColor: string;
    borderColor: string;
    description: string;
    tip: string;
    energy: string;
    days: string;
  }
> = {
  [CyclePhase.menstrual]: {
    label: "Menstrual",
    icon: <Droplets size={18} />,
    dotColor: "bg-primary",
    bgColor: "bg-primary/10",
    textColor: "text-primary",
    borderColor: "border-primary/30",
    description:
      "Your body sheds the uterine lining. Rest, warmth, and gentle care are key.",
    tip: "Prioritize rest, warm foods, and light stretching or yoga.",
    energy: "Low",
    days: "Days 1–5",
  },
  [CyclePhase.follicular]: {
    label: "Follicular",
    icon: <Flower2 size={18} />,
    dotColor: "bg-accent",
    bgColor: "bg-accent/10",
    textColor: "text-accent",
    borderColor: "border-accent/30",
    description:
      "Estrogen rises and follicles mature. Energy builds — a great time to start new things.",
    tip: "Try new workouts, brainstorm ideas, or take on creative projects.",
    energy: "Rising",
    days: "Days 6–13",
  },
  [CyclePhase.ovulatory]: {
    label: "Ovulatory",
    icon: <Sun size={18} />,
    dotColor: "bg-chart-4",
    bgColor: "bg-chart-4/10",
    textColor: "text-chart-4",
    borderColor: "border-chart-4/30",
    description:
      "Peak estrogen and a surge of LH. Your energy and social drive are at their highest.",
    tip: "Schedule important meetings, workouts, or social events — you're at your best.",
    energy: "Peak",
    days: "Days 14–16",
  },
  [CyclePhase.luteal]: {
    label: "Luteal",
    icon: <Moon size={18} />,
    dotColor: "bg-chart-5",
    bgColor: "bg-chart-5/10",
    textColor: "text-chart-5",
    borderColor: "border-chart-5/30",
    description:
      "Progesterone rises then drops. Focus on completion, self-care, and gentle routines.",
    tip: "Journal, batch-complete tasks, and embrace comfort foods and early nights.",
    energy: "Declining",
    days: "Days 17–28",
  },
};

const PHASE_ORDER: CyclePhase[] = [
  CyclePhase.menstrual,
  CyclePhase.follicular,
  CyclePhase.ovulatory,
  CyclePhase.luteal,
];

const MOOD_BUTTONS: {
  emotion: EmotionType;
  emoji: string;
  label: string;
  color: string;
}[] = [
  {
    emotion: EmotionType.happy,
    emoji: "😊",
    label: "Happy",
    color: "bg-chart-4/15 border-chart-4/30 text-chart-4 hover:bg-chart-4/25",
  },
  {
    emotion: EmotionType.sad,
    emoji: "😢",
    label: "Sad",
    color: "bg-chart-2/15 border-chart-2/30 text-chart-2 hover:bg-chart-2/25",
  },
  {
    emotion: EmotionType.anxious,
    emoji: "😰",
    label: "Anxious",
    color: "bg-chart-5/15 border-chart-5/30 text-chart-5 hover:bg-chart-5/25",
  },
  {
    emotion: EmotionType.calm,
    emoji: "😌",
    label: "Calm",
    color: "bg-accent/15 border-accent/30 text-accent hover:bg-accent/25",
  },
  {
    emotion: EmotionType.energetic,
    emoji: "⚡",
    label: "Energetic",
    color: "bg-primary/15 border-primary/30 text-primary hover:bg-primary/25",
  },
];

const EMOTION_DOT_COLOR: Record<EmotionType, string> = {
  [EmotionType.happy]: "bg-chart-4",
  [EmotionType.sad]: "bg-chart-2",
  [EmotionType.anxious]: "bg-chart-5",
  [EmotionType.calm]: "bg-accent",
  [EmotionType.energetic]: "bg-primary",
};

const EMOTION_EMOJI: Record<EmotionType, string> = {
  [EmotionType.happy]: "😊",
  [EmotionType.sad]: "😢",
  [EmotionType.anxious]: "😰",
  [EmotionType.calm]: "😌",
  [EmotionType.energetic]: "⚡",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ── Helpers ──────────────────────────────────────────────────────────────────

function toDateKey(ts: bigint): string {
  return new Date(Number(ts)).toISOString().slice(0, 10);
}

function dateToTs(dateStr: string): bigint {
  return BigInt(new Date(dateStr).getTime());
}

function phaseFromDay(dayInCycle: number): CyclePhase {
  if (dayInCycle <= 5) return CyclePhase.menstrual;
  if (dayInCycle <= 13) return CyclePhase.follicular;
  if (dayInCycle <= 16) return CyclePhase.ovulatory;
  return CyclePhase.luteal;
}

function predictNextCycleDate(startDate: bigint, cycleLength: bigint): string {
  const next = Number(startDate) + Number(cycleLength) * 86400000;
  return new Date(next).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PhaseCard({ entry }: { entry: CycleEntryView }) {
  const phase = entry.currentPhase;
  const meta = PHASE_META[phase];
  const dayInCycle =
    Math.floor((Date.now() - Number(entry.startDate)) / 86400000) + 1;
  const nextDate = predictNextCycleDate(entry.startDate, entry.cycleLength);

  return (
    <div
      className={`bg-card border rounded-2xl p-4 ${meta.borderColor}`}
      data-ocid="health.current_phase_card"
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className={`h-11 w-11 rounded-xl flex items-center justify-center ${meta.bgColor} ${meta.textColor} shrink-0`}
        >
          {meta.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">Current Phase</p>
          <h3
            className={`font-display font-bold text-lg leading-tight ${meta.textColor}`}
          >
            {meta.label}
          </h3>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-muted-foreground">Day</p>
          <p className="font-display font-bold text-2xl text-foreground">
            {dayInCycle}
          </p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
        {meta.description}
      </p>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <TrendingUp size={12} className={meta.textColor} />
          <span className="text-foreground font-medium">
            Energy: {meta.energy}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays size={12} className="text-muted-foreground" />
          <span className="text-muted-foreground">Next: {nextDate}</span>
        </div>
      </div>
    </div>
  );
}

function PhaseTimeline({ currentPhase }: { currentPhase: CyclePhase }) {
  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.phase_timeline"
    >
      <h3 className="font-display font-semibold text-foreground mb-3 text-sm">
        Cycle Phases
      </h3>
      <div className="space-y-2">
        {PHASE_ORDER.map((ph) => {
          const meta = PHASE_META[ph];
          const active = ph === currentPhase;
          return (
            <div
              key={ph}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-smooth ${
                active
                  ? `${meta.bgColor} ${meta.borderColor}`
                  : "bg-muted/50 border-transparent"
              }`}
            >
              <span
                className={active ? meta.textColor : "text-muted-foreground"}
              >
                {meta.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium ${active ? meta.textColor : "text-foreground"}`}
                >
                  {meta.label}
                </p>
                <p className="text-xs text-muted-foreground">{meta.tip}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {meta.days}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CycleLogger({
  onSave,
  isPending,
}: {
  onSave: (startDate: string, days: number) => void;
  isPending: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [length, setLength] = useState(28);

  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.cycle_logger"
    >
      <h3 className="font-display font-semibold text-foreground mb-3 text-sm">
        Log Cycle Start
      </h3>
      <div className="flex gap-3 items-end">
        <div className="flex-1">
          <label
            className="text-xs text-muted-foreground mb-1 block"
            htmlFor="cycle-start-date"
          >
            Start date
          </label>
          <input
            id="cycle-start-date"
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            data-ocid="health.cycle_date_input"
            className="w-full rounded-xl border border-input bg-muted/60 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="w-24">
          <label
            className="text-xs text-muted-foreground mb-1 block"
            htmlFor="cycle-length"
          >
            Length (days)
          </label>
          <input
            id="cycle-length"
            type="number"
            min={21}
            max={40}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            data-ocid="health.cycle_length_input"
            className="w-full rounded-xl border border-input bg-muted/60 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button
          type="button"
          size="sm"
          disabled={isPending || !date}
          onClick={() => onSave(date, length)}
          data-ocid="health.cycle_save_button"
          className="shrink-0"
        >
          {isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}

function MoodQuickLogger({
  onLog,
  isPending,
  loggedToday,
}: {
  onLog: (emotion: EmotionType) => void;
  isPending: boolean;
  loggedToday: EmotionType | null;
}) {
  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.mood_logger"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-foreground text-sm">
          How are you feeling?
        </h3>
        {loggedToday && (
          <Badge variant="outline" className="text-xs">
            {EMOTION_EMOJI[loggedToday]} Logged today
          </Badge>
        )}
      </div>
      <div className="flex gap-2">
        {MOOD_BUTTONS.map(({ emotion, emoji, label, color }) => (
          <button
            key={emotion}
            type="button"
            disabled={isPending}
            onClick={() => onLog(emotion)}
            data-ocid={`health.mood_button.${emotion}`}
            className={`flex-1 flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-medium transition-smooth disabled:opacity-50 ${color} ${loggedToday === emotion ? "ring-2 ring-offset-1 ring-current" : ""}`}
          >
            <span className="text-base">{emoji}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function MoodCalendar({ moodLogs }: { moodLogs: MoodLog[] }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const logMap: Record<string, EmotionType> = {};
  for (const log of moodLogs) {
    logMap[toDateKey(log.date)] = log.emotion;
  }

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthName = new Date(viewYear, viewMonth).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  type CalCell = { key: string; day: number | null; dateStr: string };
  const calCells: CalCell[] = [];
  for (let e = 0; e < firstDay; e++) {
    calCells.push({
      key: `pad-${viewYear}-${viewMonth}-${e}`,
      day: null,
      dateStr: "",
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    calCells.push({ key: ds, day: d, dateStr: ds });
  }
  while (calCells.length % 7 !== 0) {
    calCells.push({
      key: `trail-${viewYear}-${viewMonth}-${calCells.length}`,
      day: null,
      dateStr: "",
    });
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  }

  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.mood_calendar"
    >
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          data-ocid="health.mood_calendar_prev"
          className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-muted transition-smooth"
          aria-label="Previous month"
        >
          <ChevronLeft size={16} className="text-muted-foreground" />
        </button>
        <h3 className="font-display font-semibold text-foreground text-sm">
          {monthName}
        </h3>
        <button
          type="button"
          onClick={nextMonth}
          data-ocid="health.mood_calendar_next"
          className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-muted transition-smooth"
          aria-label="Next month"
        >
          <ChevronRight size={16} className="text-muted-foreground" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d) => (
          <div
            key={d}
            className="text-center text-xs text-muted-foreground py-1 font-medium"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {calCells.map(({ key, day, dateStr }) => {
          if (!day) return <div key={key} />;
          const emotion = logMap[dateStr];
          const isToday =
            viewYear === today.getFullYear() &&
            viewMonth === today.getMonth() &&
            day === today.getDate();
          return (
            <div
              key={key}
              className={`relative flex flex-col items-center py-1 rounded-lg ${
                isToday ? "bg-primary/10" : ""
              }`}
            >
              <span
                className={`text-xs leading-none mb-0.5 ${
                  isToday
                    ? "text-primary font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                {day}
              </span>
              {emotion ? (
                <span
                  className={`h-2 w-2 rounded-full ${EMOTION_DOT_COLOR[emotion]}`}
                  title={emotion}
                />
              ) : (
                <span className="h-2 w-2 rounded-full bg-transparent" />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 pt-3 border-t border-border">
        {MOOD_BUTTONS.map(({ emotion, emoji, label, color: _c }) => (
          <div key={emotion} className="flex items-center gap-1">
            <span
              className={`h-2 w-2 rounded-full ${EMOTION_DOT_COLOR[emotion]}`}
            />
            <span className="text-xs text-muted-foreground">
              {emoji} {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeeklyInsights({ moodLogs }: { moodLogs: MoodLog[] }) {
  const now = Date.now();
  const weekAgo = now - 7 * 86400000;
  const weekLogs = moodLogs.filter((l) => Number(l.date) >= weekAgo);

  // Count emotions
  const counts: Partial<Record<EmotionType, number>> = {};
  for (const l of weekLogs) {
    counts[l.emotion] = (counts[l.emotion] ?? 0) + 1;
  }
  const top3 = (Object.entries(counts) as [EmotionType, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // 7-day trend dots (newest right)
  const trendDays = Array.from({ length: 7 }, (_, i) => {
    const dayStart = new Date(now - (6 - i) * 86400000);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);
    const log = weekLogs.find(
      (l) =>
        Number(l.date) >= dayStart.getTime() &&
        Number(l.date) <= dayEnd.getTime(),
    );
    return log?.emotion ?? null;
  });

  const dayLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now - (6 - i) * 86400000);
    return d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1);
  });

  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.weekly_insights"
    >
      <div className="flex items-center gap-2 mb-3">
        <Activity size={16} className="text-primary" />
        <h3 className="font-display font-semibold text-foreground text-sm">
          Weekly Insights
        </h3>
        <span className="ml-auto text-xs text-muted-foreground">
          {weekLogs.length} entries
        </span>
      </div>

      {weekLogs.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-2">
          No mood entries this week yet.
        </p>
      ) : (
        <>
          {/* Top emotions */}
          <div className="flex gap-2 mb-4">
            {top3.map(([emotion, count]) => (
              <div
                key={emotion}
                className="flex-1 rounded-xl bg-muted/60 p-2.5 text-center"
              >
                <p className="text-lg">{EMOTION_EMOJI[emotion]}</p>
                <p className="text-xs font-medium text-foreground capitalize mt-0.5">
                  {emotion}
                </p>
                <p className="text-xs text-muted-foreground">{count}×</p>
              </div>
            ))}
          </div>

          {/* 7-day trend */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">
              7-day mood trend
            </p>
            <div className="grid grid-cols-7 gap-1">
              {trendDays.map((emotion, i) => (
                <div
                  key={dayLabels[i] + String(i)}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-sm border ${
                      emotion
                        ? `${EMOTION_DOT_COLOR[emotion]}/20 border-current`
                        : "bg-muted border-transparent"
                    }`}
                  >
                    {emotion ? EMOTION_EMOJI[emotion] : ""}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {dayLabels[i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CycleHistory({ entries }: { entries: CycleEntryView[] }) {
  if (entries.length === 0) return null;
  const sorted = [...entries].sort(
    (a, b) => Number(b.startDate) - Number(a.startDate),
  );
  const _latest = sorted[0];
  const history = sorted.slice(1, 6);

  return (
    <div
      className="bg-card border border-border rounded-2xl p-4"
      data-ocid="health.cycle_history"
    >
      <h3 className="font-display font-semibold text-foreground mb-3 text-sm">
        Cycle History
      </h3>
      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No previous cycles logged yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {history.map((entry, i) => {
            const meta = PHASE_META[entry.currentPhase];
            const startStr = new Date(
              Number(entry.startDate),
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
            return (
              <li
                key={Number(entry.id)}
                className="flex items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
                data-ocid={`health.cycle_history.item.${i + 1}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${meta.dotColor} shrink-0`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">Started {startStr}</p>
                  <p className={`text-xs ${meta.textColor} capitalize`}>
                    {meta.label} phase
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {Number(entry.cycleLength)}d cycle
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function AIInsightCard({
  title,
  icon,
  text,
}: { title: string; icon: React.ReactNode; text: string | null | undefined }) {
  if (!text) return null;
  return (
    <div className="bg-primary/8 border border-primary/20 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-primary">{icon}</span>
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
          {title}
        </span>
      </div>
      <p className="text-sm text-foreground leading-relaxed">{text}</p>
    </div>
  );
}

// ── Fallback content ──────────────────────────────────────────────────────────

const FALLBACK_CYCLE: CycleEntryView = {
  id: BigInt(1),
  startDate: BigInt(Date.now() - 18 * 86400000),
  cycleLength: BigInt(28),
  currentPhase: CyclePhase.luteal,
  userId: null as unknown as import("@/backend").UserId,
};

const FALLBACK_MOODS: MoodLog[] = [
  {
    id: BigInt(1),
    date: BigInt(Date.now() - 6 * 86400000),
    emotion: EmotionType.happy,
    note: "Morning yoga",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(2),
    date: BigInt(Date.now() - 5 * 86400000),
    emotion: EmotionType.energetic,
    note: "Productive day",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(3),
    date: BigInt(Date.now() - 4 * 86400000),
    emotion: EmotionType.calm,
    note: "Evening walk",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(4),
    date: BigInt(Date.now() - 3 * 86400000),
    emotion: EmotionType.anxious,
    note: "Presentation nerves",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(5),
    date: BigInt(Date.now() - 2 * 86400000),
    emotion: EmotionType.happy,
    note: "Lunch with friends",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(6),
    date: BigInt(Date.now() - 86400000),
    emotion: EmotionType.calm,
    note: "Tea & reading",
    userId: FALLBACK_CYCLE.userId,
  },
  {
    id: BigInt(7),
    date: BigInt(Date.now()),
    emotion: EmotionType.energetic,
    note: undefined,
    userId: FALLBACK_CYCLE.userId,
  },
];

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function HealthPage() {
  const [activeSection, setActiveSection] = useState<"cycle" | "mood">("cycle");
  const [loggedEmotion, setLoggedEmotion] = useState<EmotionType | null>(null);
  const [cycleSuccess, setCycleSuccess] = useState(false);

  const cycleQuery = useListCycleEntries();
  const moodQuery = useListMoodLogs();
  const addCycleMut = useAddCycleEntry();
  const addMoodMut = useAddMoodLog();

  const entries: CycleEntryView[] =
    cycleQuery.data && cycleQuery.data.length > 0
      ? cycleQuery.data
      : [FALLBACK_CYCLE];

  const moodLogs: MoodLog[] =
    moodQuery.data && moodQuery.data.length > 0
      ? moodQuery.data
      : FALLBACK_MOODS;

  const sortedEntries = [...entries].sort(
    (a, b) => Number(b.startDate) - Number(a.startDate),
  );
  const latestEntry = sortedEntries[0];

  // Determine today's logged mood
  const today = new Date().toISOString().slice(0, 10);
  const todayLog = moodLogs.find((l) => toDateKey(l.date) === today);
  const todayEmotion = loggedEmotion ?? (todayLog ? todayLog.emotion : null);

  const todayTs = BigInt(new Date().setHours(0, 0, 0, 0));
  const predQuery = useGetDailyPrediction(todayTs);
  const recQuery = useGetPhaseRecommendation(latestEntry?.currentPhase ?? null);

  function handleLogMood(emotion: EmotionType) {
    setLoggedEmotion(emotion);
    addMoodMut.mutate({
      date: BigInt(Date.now()),
      emotion,
      note: null,
    });
  }

  function handleSaveCycle(dateStr: string, days: number) {
    const ts = dateToTs(dateStr);
    const dayInCycle = Math.floor((Date.now() - Number(ts)) / 86400000) + 1;
    const phase = phaseFromDay(dayInCycle);
    addCycleMut.mutate(
      { startDate: ts, cycleLength: BigInt(days), phase },
      { onSuccess: () => setCycleSuccess(true) },
    );
  }

  const FALLBACK_PREDICTION =
    "You're in your luteal phase — your body may need more rest and comfort foods. Ovulation is expected next week. Focus on journaling, light exercise, and early sleep.";

  const FALLBACK_RECOMMENDATION =
    "During the luteal phase, prioritize reducing stress, warming foods, and creative activities. Gentle yoga or a calming walk can help balance your mood.";

  return (
    <div className="flex flex-col" data-ocid="health.page">
      <PageHeader
        title="Health & Wellness"
        subtitle="Cycle intelligence & mood insights"
      />

      {/* Section tabs */}
      <div className="px-4 pt-4">
        <div className="flex gap-2 bg-muted rounded-xl p-1">
          {(["cycle", "mood"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setActiveSection(s)}
              data-ocid={`health.${s}_tab`}
              className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-smooth ${
                activeSection === s
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "cycle" ? "🌸 Cycle Tracker" : "💭 Mood Log"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {activeSection === "cycle" && (
          <>
            {/* Current phase card */}
            {cycleQuery.isLoading ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : (
              <PhaseCard entry={latestEntry} />
            )}

            {/* Phase timeline / descriptions */}
            <PhaseTimeline currentPhase={latestEntry.currentPhase} />

            {/* Log new cycle */}
            <CycleLogger
              onSave={handleSaveCycle}
              isPending={addCycleMut.isPending}
            />
            {cycleSuccess && (
              <p
                className="text-xs text-accent text-center"
                data-ocid="health.cycle_save_success"
              >
                ✓ Cycle entry saved!
              </p>
            )}

            {/* AI Energy prediction */}
            {predQuery.isLoading ? (
              <Skeleton className="h-20 rounded-2xl" />
            ) : (
              <AIInsightCard
                title="Energy Prediction"
                icon={<Zap size={14} />}
                text={predQuery.data ?? FALLBACK_PREDICTION}
              />
            )}

            {/* Phase recommendation */}
            {recQuery.isLoading ? (
              <Skeleton className="h-20 rounded-2xl" />
            ) : (
              <AIInsightCard
                title="Phase Recommendation"
                icon={<Brain size={14} />}
                text={recQuery.data ?? FALLBACK_RECOMMENDATION}
              />
            )}

            {/* Cycle history */}
            {cycleQuery.isLoading ? (
              <Skeleton className="h-28 rounded-2xl" />
            ) : (
              <CycleHistory entries={entries} />
            )}
          </>
        )}

        {activeSection === "mood" && (
          <>
            {/* Quick mood logger */}
            <MoodQuickLogger
              onLog={handleLogMood}
              isPending={addMoodMut.isPending}
              loggedToday={todayEmotion}
            />
            {addMoodMut.isSuccess && (
              <p
                className="text-xs text-accent text-center"
                data-ocid="health.mood_log_success"
              >
                ✓ Mood logged!
              </p>
            )}

            {/* Weekly insights */}
            {moodQuery.isLoading ? (
              <Skeleton className="h-40 rounded-2xl" />
            ) : (
              <WeeklyInsights moodLogs={moodLogs} />
            )}

            {/* Mood calendar */}
            {moodQuery.isLoading ? (
              <Skeleton className="h-64 rounded-2xl" />
            ) : (
              <MoodCalendar moodLogs={moodLogs} />
            )}
          </>
        )}

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>
    </div>
  );
}
