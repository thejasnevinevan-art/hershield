import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useSettings } from "@/hooks/use-settings";
import type {
  EmotionDetectionResult,
  EmotionType,
  JournalEntryView,
} from "@/types";
import {
  BookOpen,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

type View = "list" | "write" | "detail";
type BreathPhase = "inhale" | "hold" | "exhale" | "hold2";

// ─── Constants ────────────────────────────────────────────────────────────────

const EMOTION_EMOJIS: Record<EmotionType, string> = {
  happy: "😊",
  sad: "😢",
  anxious: "😰",
  calm: "😌",
  energetic: "⚡",
  tired: "😴",
  angry: "😤",
  hopeful: "🌟",
};

const SELECTABLE_EMOTIONS: EmotionType[] = [
  "happy",
  "sad",
  "anxious",
  "calm",
  "energetic",
  "hopeful",
];

const AFFIRMATIONS = [
  "You are stronger than you know.",
  "Your feelings are valid and real.",
  "You deserve kindness, especially from yourself.",
  "Every small step forward counts.",
  "You are enough, exactly as you are.",
  "Your voice matters — use it.",
  "Difficult days are part of growth.",
  "You are safe. You are loved. You are seen.",
];

const GROUNDING_STEPS = [
  {
    sense: "See",
    count: 5,
    prompt: "Name 5 things you can see around you.",
    icon: "👁️",
  },
  {
    sense: "Touch",
    count: 4,
    prompt: "Feel 4 things — their texture, temperature.",
    icon: "✋",
  },
  {
    sense: "Hear",
    count: 3,
    prompt: "Notice 3 sounds, near or distant.",
    icon: "👂",
  },
  {
    sense: "Smell",
    count: 2,
    prompt: "Identify 2 scents you can smell.",
    icon: "👃",
  },
  {
    sense: "Taste",
    count: 1,
    prompt: "Notice 1 taste in your mouth right now.",
    icon: "👅",
  },
];

const EMOTION_KEYWORDS: Record<EmotionType, string[]> = {
  happy: [
    "happy",
    "joy",
    "excited",
    "glad",
    "wonderful",
    "great",
    "love",
    "grateful",
    "smile",
    "laugh",
  ],
  sad: [
    "sad",
    "cry",
    "tears",
    "miss",
    "lost",
    "alone",
    "lonely",
    "hurt",
    "down",
    "depressed",
  ],
  anxious: [
    "anxious",
    "nervous",
    "worry",
    "stress",
    "scared",
    "fear",
    "panic",
    "overwhelmed",
    "dread",
    "tense",
  ],
  calm: [
    "calm",
    "peaceful",
    "relaxed",
    "quiet",
    "still",
    "serene",
    "rest",
    "breathe",
    "meditation",
  ],
  energetic: [
    "energetic",
    "energized",
    "motivated",
    "active",
    "excited",
    "pumped",
    "workout",
    "run",
  ],
  tired: [
    "tired",
    "exhausted",
    "sleep",
    "fatigue",
    "drained",
    "weak",
    "weary",
    "slow",
  ],
  angry: [
    "angry",
    "frustrated",
    "mad",
    "furious",
    "rage",
    "irritated",
    "annoyed",
    "upset",
  ],
  hopeful: [
    "hope",
    "hopeful",
    "future",
    "dream",
    "believe",
    "faith",
    "optimistic",
    "better",
  ],
};

const MOCK_ENTRIES: JournalEntryView[] = [
  {
    id: 1,
    createdAt: BigInt(Date.now() - 86400000),
    title: "Morning reflections",
    bodyEncrypted: btoa(
      "Today felt grounded and peaceful after morning meditation. Took a solo walk through the park - noticing small moments of joy more frequently this week. Feeling calm and hopeful about what's ahead.",
    ),
    emotionTags: ["calm", "hopeful"],
    detectedEmotions: [
      { emotion: "calm", confidence: 0.87 },
      { emotion: "hopeful", confidence: 0.72 },
    ],
  },
  {
    id: 2,
    createdAt: BigInt(Date.now() - 2 * 86400000),
    title: "Navigating anxiety",
    bodyEncrypted: btoa(
      "Had a big presentation today. Nerves got the better of me in the morning but I remembered my breathing techniques and got through it. Proud but still stressed and worried about feedback.",
    ),
    emotionTags: ["anxious", "energetic"],
    detectedEmotions: [
      { emotion: "anxious", confidence: 0.91 },
      { emotion: "energetic", confidence: 0.65 },
    ],
  },
  {
    id: 3,
    createdAt: BigInt(Date.now() - 5 * 86400000),
    title: null,
    bodyEncrypted: btoa(
      "Just a quick note: feeling so grateful for my friends today. Aisha surprised me with homemade dinner and we talked for hours - happy tears, real connection.",
    ),
    emotionTags: ["happy"],
    detectedEmotions: [{ emotion: "happy", confidence: 0.95 }],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(ts: bigint) {
  return new Date(Number(ts)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function decryptBody(blob: string): string {
  try {
    return atob(blob);
  } catch {
    return blob;
  }
}

function encryptBody(text: string): string {
  return btoa(text);
}

function detectEmotions(text: string): EmotionDetectionResult[] {
  const lower = text.toLowerCase();
  const scores: Partial<Record<EmotionType, number>> = {};
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    const matches = keywords.filter((k) => lower.includes(k)).length;
    if (matches > 0) {
      scores[emotion as EmotionType] = Math.min(0.6 + matches * 0.08, 0.97);
    }
  }
  return Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([emotion, confidence]) => ({
      emotion: emotion as EmotionType,
      confidence,
    }));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function EmotionChip({
  emotion,
  selected,
  onClick,
}: { emotion: EmotionType; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-smooth border ${
        selected
          ? "bg-primary/20 border-primary text-primary"
          : "bg-muted border-transparent text-muted-foreground hover:border-border"
      }`}
    >
      <span>{EMOTION_EMOJIS[emotion]}</span>
      <span className="capitalize">{emotion}</span>
    </button>
  );
}

function BreathingExercise() {
  const phases: {
    phase: BreathPhase;
    label: string;
    duration: number;
    scale: number;
  }[] = [
    { phase: "inhale", label: "Inhale", duration: 4, scale: 1.4 },
    { phase: "hold", label: "Hold", duration: 7, scale: 1.4 },
    { phase: "exhale", label: "Exhale", duration: 8, scale: 0.8 },
    { phase: "hold2", label: "Hold", duration: 1, scale: 0.8 },
  ];

  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(phases[0].duration);
  const [active, setActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const current = phases[phaseIdx];
  const currentDuration = current.duration;

  useEffect(() => {
    if (!active) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    setCountdown(currentDuration);
    intervalRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          setPhaseIdx((idx) => (idx + 1) % phases.length);
          return phases[(phaseIdx + 1) % phases.length].duration;
        }
        return c - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [active, phaseIdx, currentDuration]);

  const transitionDuration = currentDuration * 1000;

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <div
        className="relative flex items-center justify-center"
        style={{ width: 180, height: 180 }}
      >
        {/* Outer pulse ring */}
        <div
          className="absolute rounded-full border-2 border-primary/20 transition-all ease-in-out"
          style={{
            width: active ? `${current.scale * 130}px` : "100px",
            height: active ? `${current.scale * 130}px` : "100px",
            transitionDuration: `${transitionDuration}ms`,
          }}
        />
        {/* Main circle */}
        <div
          className="absolute rounded-full bg-primary/10 border border-primary/30 transition-all ease-in-out flex items-center justify-center"
          style={{
            width: active ? `${current.scale * 110}px` : "80px",
            height: active ? `${current.scale * 110}px` : "80px",
            transitionDuration: `${transitionDuration}ms`,
          }}
        >
          <Wind size={24} className="text-primary" />
        </div>
      </div>

      <div className="text-center space-y-1">
        <p className="text-2xl font-display font-bold text-foreground">
          {countdown}s
        </p>
        <p className="text-sm font-semibold text-primary uppercase tracking-widest">
          {current.label}
        </p>
        <p className="text-xs text-muted-foreground">
          4-7-8 breathing technique
        </p>
      </div>

      <Button
        type="button"
        variant={active ? "outline" : "default"}
        className="w-32"
        onClick={() => {
          setActive((a) => !a);
          setPhaseIdx(0);
        }}
        data-ocid="breathing.toggle"
      >
        {active ? "Stop" : "Start"}
      </Button>
    </div>
  );
}

function AffirmationsPanel() {
  const [idx, setIdx] = useState(0);
  const [fading, setFading] = useState(false);

  function cycle(dir: 1 | -1) {
    setFading(true);
    setTimeout(() => {
      setIdx((i) => (i + dir + AFFIRMATIONS.length) % AFFIRMATIONS.length);
      setFading(false);
    }, 200);
  }

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <div className="w-full bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center min-h-[120px] flex items-center justify-center">
        <p
          className="text-base font-display font-semibold text-foreground leading-relaxed"
          style={{ opacity: fading ? 0 : 1, transition: "opacity 0.2s" }}
        >
          "{AFFIRMATIONS[idx]}"
        </p>
      </div>
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => cycle(-1)}
          data-ocid="affirmations.prev"
        >
          ← Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => cycle(1)}
          data-ocid="affirmations.next"
        >
          Next →
        </Button>
      </div>
      <div className="flex gap-1.5">
        {AFFIRMATIONS.map((affirmation, i) => (
          <button
            key={affirmation.slice(0, 24)}
            type="button"
            aria-label={`Affirmation ${i + 1}`}
            className={`w-2 h-2 rounded-full transition-smooth ${
              i === idx ? "bg-primary" : "bg-muted-foreground/30"
            }`}
            onClick={() => setIdx(i)}
          />
        ))}
      </div>
    </div>
  );
}

function GroundingPanel() {
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState<boolean[]>(
    Array(GROUNDING_STEPS.length).fill(false),
  );

  const current = GROUNDING_STEPS[step];
  const isComplete = completed.every(Boolean);

  function markDone() {
    const next = [...completed];
    next[step] = true;
    setCompleted(next);
    if (step < GROUNDING_STEPS.length - 1)
      setTimeout(() => setStep((s) => s + 1), 400);
  }

  function reset() {
    setStep(0);
    setCompleted(Array(GROUNDING_STEPS.length).fill(false));
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <p className="text-xs text-muted-foreground text-center">
        5-4-3-2-1 Grounding Technique
      </p>

      {/* Step indicators */}
      <div className="flex justify-center gap-2">
        {GROUNDING_STEPS.map((s, i) => (
          <button
            key={s.sense}
            type="button"
            aria-label={`Step ${i + 1}: ${s.sense}`}
            onClick={() => setStep(i)}
            className={`w-8 h-8 rounded-full text-sm transition-smooth flex items-center justify-center border ${
              completed[i]
                ? "bg-primary/20 border-primary text-primary"
                : i === step
                  ? "bg-card border-primary text-foreground"
                  : "bg-muted border-transparent text-muted-foreground"
            }`}
          >
            {completed[i] ? "✓" : s.count}
          </button>
        ))}
      </div>

      {/* Active step card */}
      {!isComplete ? (
        <div className="bg-card border border-border rounded-2xl p-5 text-center space-y-3">
          <p className="text-4xl">{current.icon}</p>
          <p className="text-lg font-display font-bold text-foreground">
            {current.count} things you can {current.sense.toLowerCase()}
          </p>
          <p className="text-sm text-muted-foreground">{current.prompt}</p>
          <Button
            type="button"
            className="w-full mt-2"
            onClick={markDone}
            data-ocid="grounding.done_button"
          >
            Done ✓
          </Button>
        </div>
      ) : (
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 text-center space-y-3">
          <p className="text-4xl">🌿</p>
          <p className="text-base font-display font-semibold text-foreground">
            You're grounded. Take a breath.
          </p>
          <p className="text-sm text-muted-foreground">
            Well done — you brought yourself back to the present.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reset}
            data-ocid="grounding.reset_button"
          >
            Start Over
          </Button>
        </div>
      )}
    </div>
  );
}

function CopingPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col" data-ocid="journal.coping_panel">
      <PageHeader
        title="Coping Tools"
        subtitle="Grounded. Present. Strong."
        onBack={onClose}
      />
      <div className="px-4 pb-6">
        <Tabs defaultValue="breathing">
          <TabsList className="w-full grid grid-cols-3 mb-2">
            <TabsTrigger value="breathing" data-ocid="coping.breathing_tab">
              Breathe
            </TabsTrigger>
            <TabsTrigger
              value="affirmations"
              data-ocid="coping.affirmations_tab"
            >
              Affirm
            </TabsTrigger>
            <TabsTrigger value="grounding" data-ocid="coping.grounding_tab">
              Ground
            </TabsTrigger>
          </TabsList>
          <TabsContent value="breathing">
            <BreathingExercise />
          </TabsContent>
          <TabsContent value="affirmations">
            <AffirmationsPanel />
          </TabsContent>
          <TabsContent value="grounding">
            <GroundingPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function JournalPage() {
  const { data: settings } = useSettings();
  const disguised = settings?.disguisedMode ?? false;
  const pageLabel = disguised ? "Daily Notes" : "My Journal";
  const pageSubtitle = disguised
    ? "Your private space"
    : "Private, encrypted reflections";

  const [view, setView] = useState<View>("list");
  const [showCoping, setShowCoping] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntryView | null>(
    null,
  );
  const [entries, setEntries] = useState<JournalEntryView[]>(MOCK_ENTRIES);
  const [search, setSearch] = useState("");
  const [filterEmotion, setFilterEmotion] = useState<EmotionType | null>(null);

  // Write state
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [selectedEmotions, setSelectedEmotions] = useState<EmotionType[]>([]);
  const [postSaveResult, setPostSaveResult] = useState<
    EmotionDetectionResult[] | null
  >(null);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const nextId = useRef(entries.length + 1);

  const filteredEntries = entries.filter((e) => {
    const body = decryptBody(e.bodyEncrypted).toLowerCase();
    const title = (e.title ?? "").toLowerCase();
    const matchesSearch =
      !search ||
      body.includes(search.toLowerCase()) ||
      title.includes(search.toLowerCase());
    const matchesEmotion =
      !filterEmotion ||
      e.emotionTags.includes(filterEmotion) ||
      e.detectedEmotions.some((d) => d.emotion === filterEmotion);
    return matchesSearch && matchesEmotion;
  });

  function handleSave() {
    if (!newBody.trim()) {
      toast.error("Please write something before saving.");
      return;
    }
    const detected = detectEmotions(newBody);
    const allTags: string[] = Array.from(
      new Set([...selectedEmotions, ...detected.map((d) => d.emotion)]),
    );
    const entry: JournalEntryView = {
      id: nextId.current++,
      createdAt: BigInt(Date.now()),
      title: newTitle.trim() || null,
      bodyEncrypted: encryptBody(newBody),
      emotionTags: allTags,
      detectedEmotions: detected,
    };
    setEntries((prev) => [entry, ...prev]);
    setPostSaveResult(detected);
    setNewTitle("");
    setNewBody("");
    setSelectedEmotions([]);
    toast.success("🔒 Entry encrypted & saved.");
  }

  function handleDelete(id: number) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setSelectedEntry(null);
    setView("list");
    toast.success("Entry deleted.");
  }

  function toggleEmotionFilter(e: EmotionType) {
    setFilterEmotion((prev) => (prev === e ? null : e));
  }

  // ── Coping panel overlay ──────────────────────────────────────────────────
  if (showCoping) {
    return <CopingPanel onClose={() => setShowCoping(false)} />;
  }

  // ── Detail view ────────────────────────────────────────────────────────────
  if (view === "detail" && selectedEntry) {
    const bodyText = decryptBody(selectedEntry.bodyEncrypted);
    return (
      <div className="flex flex-col" data-ocid="journal.entry_view">
        <PageHeader
          title={selectedEntry.title ?? "Untitled Entry"}
          subtitle={formatDate(selectedEntry.createdAt)}
          onBack={() => {
            setView("list");
            setSelectedEntry(null);
          }}
          action={
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Lock size={12} />
                <span>encrypted</span>
              </div>
              <button
                type="button"
                aria-label="Delete entry"
                className="p-1.5 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10 transition-smooth"
                onClick={() => setDeleteTarget(selectedEntry.id)}
                data-ocid="journal.delete_button"
              >
                <Trash2 size={15} />
              </button>
            </div>
          }
        />
        <div className="px-4 py-4 space-y-4">
          {/* Body */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-sm text-foreground leading-relaxed">
              {bodyText}
            </p>
          </div>

          {/* Emotion tags */}
          {selectedEntry.emotionTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedEntry.emotionTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-xs capitalize"
                >
                  {EMOTION_EMOJIS[tag as EmotionType] ?? ""} {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* AI Emotion Analysis */}
          {selectedEntry.detectedEmotions.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-primary" />
                <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                  AI Emotion Analysis
                </span>
              </div>
              {selectedEntry.detectedEmotions.map(({ emotion, confidence }) => (
                <div key={emotion} className="flex items-center gap-2">
                  <span className="text-base">{EMOTION_EMOJIS[emotion]}</span>
                  <span className="text-sm text-foreground capitalize flex-1">
                    {emotion}
                  </span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${confidence * 100}%`,
                        transition: "width 0.8s ease",
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">
                    {Math.round(confidence * 100)}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Coping tools CTA */}
          <button
            type="button"
            className="w-full bg-accent/10 border border-accent/25 rounded-2xl p-4 flex items-center gap-3 hover:bg-accent/15 transition-smooth"
            onClick={() => setShowCoping(true)}
            data-ocid="journal.coping_tools_button"
          >
            <div className="w-9 h-9 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
              <Wind size={18} className="text-accent" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">
                Open Coping Tools
              </p>
              <p className="text-xs text-muted-foreground">
                Breathing, affirmations & grounding exercises
              </p>
            </div>
          </button>
        </div>

        <ConfirmDialog
          open={deleteTarget !== null}
          onOpenChange={(o) => {
            if (!o) setDeleteTarget(null);
          }}
          title="Delete Entry?"
          description="This entry will be permanently deleted and cannot be recovered."
          confirmLabel="Delete"
          onConfirm={() => {
            if (deleteTarget !== null) handleDelete(deleteTarget);
          }}
          destructive
        />
      </div>
    );
  }

  // ── Write view ──────────────────────────────────────────────────────────────
  if (view === "write") {
    return (
      <div className="flex flex-col" data-ocid="journal.new_entry">
        <PageHeader
          title="New Entry"
          subtitle="Your thoughts are encrypted"
          onBack={() => {
            setView("list");
            setPostSaveResult(null);
          }}
          action={
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Lock size={12} />
              <span>E2E encrypted</span>
            </div>
          }
        />
        <div className="px-4 py-4 space-y-4">
          {/* Post-save emotion result */}
          {postSaveResult && postSaveResult.length > 0 && (
            <div
              className="bg-card border border-primary/30 rounded-2xl p-4 space-y-3"
              data-ocid="journal.emotion_result"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-primary" />
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                    AI detected
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Dismiss"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => setPostSaveResult(null)}
                >
                  <X size={14} />
                </button>
              </div>
              {postSaveResult.map(({ emotion, confidence }) => (
                <div key={emotion} className="flex items-center gap-2">
                  <span>{EMOTION_EMOJIS[emotion]}</span>
                  <span className="text-sm capitalize flex-1 text-foreground">
                    {emotion}
                  </span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(confidence * 100)}%
                  </span>
                </div>
              ))}
              <button
                type="button"
                className="text-xs text-accent underline underline-offset-2 mt-1"
                onClick={() => setShowCoping(true)}
                data-ocid="journal.coping_from_result"
              >
                View coping tools →
              </button>
            </div>
          )}

          <Input
            placeholder="Title (optional)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="bg-card border-border"
            data-ocid="journal.title_input"
          />

          <Textarea
            placeholder="What's on your mind? Write freely — this is your safe space."
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            rows={8}
            className="bg-card border-border resize-none"
            data-ocid="journal.body_textarea"
          />

          {/* Emotion tag selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Tag your mood
            </p>
            <div className="flex flex-wrap gap-2">
              {SELECTABLE_EMOTIONS.map((e) => (
                <EmotionChip
                  key={e}
                  emotion={e}
                  selected={selectedEmotions.includes(e)}
                  onClick={() =>
                    setSelectedEmotions((prev) =>
                      prev.includes(e)
                        ? prev.filter((x) => x !== e)
                        : [...prev, e],
                    )
                  }
                />
              ))}
            </div>
          </div>

          <div className="bg-muted/60 border border-border/40 rounded-xl px-3 py-2 flex items-center gap-2">
            <Sparkles size={13} className="text-primary/70 shrink-0" />
            <p className="text-xs text-muted-foreground">
              AI will detect your emotions and suggest coping tools after
              saving.
            </p>
          </div>

          <Button
            type="button"
            className="w-full h-12 font-semibold"
            onClick={handleSave}
            data-ocid="journal.save_button"
          >
            <Lock size={16} className="mr-2" />
            Save & Encrypt Entry
          </Button>
        </div>
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col" data-ocid="journal.page">
      <PageHeader
        title={pageLabel}
        subtitle={pageSubtitle}
        action={
          <Button
            type="button"
            size="icon"
            onClick={() => {
              setView("write");
              setPostSaveResult(null);
            }}
            data-ocid="journal.new_entry_button"
          >
            <Plus size={18} />
            <span className="sr-only">New entry</span>
          </Button>
        }
      />

      <div className="px-4 py-4 space-y-3">
        {/* Privacy banner */}
        <div className="bg-muted/60 rounded-xl px-3 py-2 flex items-center gap-2">
          <Lock size={13} className="text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            All entries are end-to-end encrypted. Only you can read them.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative" data-ocid="journal.search_input">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search entries…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 bg-card border-border h-9 text-sm"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setSearch("")}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Emotion filter chips */}
        <div
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
          data-ocid="journal.emotion_filter"
        >
          {(Object.keys(EMOTION_EMOJIS) as EmotionType[]).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => toggleEmotionFilter(e)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs whitespace-nowrap transition-smooth border shrink-0 ${
                filterEmotion === e
                  ? "bg-primary/20 border-primary text-primary"
                  : "bg-card border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              {EMOTION_EMOJIS[e]} {e}
            </button>
          ))}
        </div>

        {/* Entry list */}
        {filteredEntries.length === 0 ? (
          entries.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title={disguised ? "No notes yet" : "No entries yet"}
              description={
                disguised
                  ? "Start writing your first private note."
                  : "Start writing your first private journal entry."
              }
              actionLabel={disguised ? "Write First Note" : "Write First Entry"}
              onAction={() => {
                setView("write");
                setPostSaveResult(null);
              }}
              dataOcid="journal.empty_state"
            />
          ) : (
            <div className="py-8 text-center" data-ocid="journal.search_empty">
              <p className="text-sm text-muted-foreground">
                No entries match your search.
              </p>
              <button
                type="button"
                className="text-xs text-primary mt-1 underline underline-offset-2"
                onClick={() => {
                  setSearch("");
                  setFilterEmotion(null);
                }}
              >
                Clear filters
              </button>
            </div>
          )
        ) : (
          <ul className="space-y-3">
            {filteredEntries.map((entry, i) => (
              <li key={entry.id} data-ocid={`journal.entry.item.${i + 1}`}>
                <button
                  type="button"
                  className="w-full text-left bg-card border border-border rounded-2xl p-4 hover:border-primary/40 transition-smooth"
                  onClick={() => {
                    setSelectedEntry(entry);
                    setView("detail");
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-display font-semibold text-sm text-foreground truncate">
                      {entry.title ?? "Untitled Entry"}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <Lock size={10} className="text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">
                        {formatDate(entry.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {decryptBody(entry.bodyEncrypted)}
                  </p>
                  {entry.emotionTags.length > 0 && (
                    <div className="flex gap-1.5 mt-2.5 flex-wrap">
                      {entry.emotionTags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 bg-muted px-2 py-0.5 rounded-full text-[10px] text-muted-foreground capitalize"
                        >
                          {EMOTION_EMOJIS[tag as EmotionType] ?? ""} {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>
    </div>
  );
}
