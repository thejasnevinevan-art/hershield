import type { backendInterface, CheckInStatus, CyclePhase, EmotionType, RiskLevel } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const mockPrincipal = Principal.fromText("2vxsx-fae");
const now = BigInt(Date.now()) * BigInt(1_000_000);

export const mockBackend: backendInterface = {
  addCycleEntry: async () => BigInt(1),
  addJournalEntry: async () => BigInt(1),
  addLocationSnapshot: async () => undefined,
  addMoodLog: async () => BigInt(1),
  addRiskZone: async () => BigInt(1),
  addTrustedContact: async () => undefined,
  confirmCheckIn: async () => true,
  deleteJournalEntry: async () => true,
  getDailyPrediction: async () => "Today is a great day for creativity. Your follicular energy supports focused work and social connections.",
  getMyProfile: async () => ({
    id: mockPrincipal,
    name: "Aria",
    trustedContacts: [
      { userId: mockPrincipal, name: "Maya (Best Friend)", phone: "+1-555-0101" },
      { userId: mockPrincipal, name: "Mom", phone: "+1-555-0102" },
    ],
    emergencyContact: { relationship: "Mother", name: "Sarah", phone: "+1-555-0100" },
  }),
  getMySettings: async () => ({
    id: mockPrincipal,
    disguisedMode: false,
    themePreference: "dark",
  }),
  getPhaseRecommendation: async () => "Focus on creative projects and social interactions. Your energy is building — use it for tasks that require collaboration.",
  getRecentLocations: async () => [
    { lat: 40.7128, lng: -74.006, timestamp: now },
  ],
  listCheckIns: async () => [
    { id: BigInt(1), status: "confirmed" as unknown as CheckInStatus, userId: mockPrincipal, scheduledAt: now, location: { lat: 40.7128, lng: -74.006, timestamp: now } },
    { id: BigInt(2), status: "pending" as unknown as CheckInStatus, userId: mockPrincipal, scheduledAt: now + BigInt(3_600_000_000_000), location: undefined },
  ],
  listCopingToolLogs: async () => [
    { id: BigInt(1), usedAt: now, userId: mockPrincipal, durationSeconds: BigInt(300), toolType: "breathing" },
    { id: BigInt(2), usedAt: now - BigInt(86_400_000_000_000), userId: mockPrincipal, durationSeconds: BigInt(600), toolType: "journaling" },
  ],
  listCycleEntries: async () => [
    { id: BigInt(1), currentPhase: "follicular" as unknown as CyclePhase, userId: mockPrincipal, cycleLength: BigInt(28), startDate: now - BigInt(7 * 86_400_000_000_000) },
  ],
  listJournalEntries: async () => [
    {
      id: BigInt(1),
      title: "Morning Reflections",
      emotionTags: ["hopeful", "calm"],
      userId: mockPrincipal,
      createdAt: now,
      bodyEncrypted: new Uint8Array([]),
      detectedEmotions: [{ emotion: "calm", confidence: 0.87 }, { emotion: "hopeful", confidence: 0.72 }],
    },
    {
      id: BigInt(2),
      title: "Processing Today",
      emotionTags: ["anxious", "reflective"],
      userId: mockPrincipal,
      createdAt: now - BigInt(86_400_000_000_000),
      bodyEncrypted: new Uint8Array([]),
      detectedEmotions: [{ emotion: "anxious", confidence: 0.65 }],
    },
    {
      id: BigInt(3),
      title: "Grateful Moments",
      emotionTags: ["happy", "energetic"],
      userId: mockPrincipal,
      createdAt: now - BigInt(2 * 86_400_000_000_000),
      bodyEncrypted: new Uint8Array([]),
      detectedEmotions: [{ emotion: "happy", confidence: 0.91 }],
    },
  ],
  listMoodLogs: async () => [
    { id: BigInt(1), emotion: "calm" as unknown as EmotionType, userId: mockPrincipal, date: now, note: "Feeling centered today" },
    { id: BigInt(2), emotion: "energetic" as unknown as EmotionType, userId: mockPrincipal, date: now - BigInt(86_400_000_000_000), note: "Had a great workout" },
    { id: BigInt(3), emotion: "anxious" as unknown as EmotionType, userId: mockPrincipal, date: now - BigInt(2 * 86_400_000_000_000), note: undefined },
  ],
  listRiskZones: async () => [
    { id: BigInt(1), userId: mockPrincipal, name: "Downtown Parking Garage", radiusMeters: 200, centerLat: 40.7128, centerLng: -74.006, riskLevel: "medium" as unknown as RiskLevel },
  ],
  listSosEvents: async () => [],
  listTrustedContacts: async () => [
    { userId: mockPrincipal, name: "Maya (Best Friend)", phone: "+1-555-0101" },
    { userId: mockPrincipal, name: "Mom", phone: "+1-555-0102" },
  ],
  logCopingTool: async () => BigInt(1),
  removeRiskZone: async () => true,
  removeTrustedContact: async () => undefined,
  resolveSos: async () => true,
  scheduleCheckIn: async () => BigInt(1),
  storeDailyPrediction: async () => undefined,
  storeDetectedEmotions: async () => true,
  storePhaseRecommendation: async () => undefined,
  triggerSos: async () => BigInt(1),
  updateCyclePhase: async () => true,
  updateJournalEntry: async () => true,
  updateSettings: async () => undefined,
  upsertProfile: async () => undefined,
};
