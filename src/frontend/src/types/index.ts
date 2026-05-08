export type UserId = string;
export type Timestamp = bigint;
export type EncryptedBlob = string;

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface TrustedContact {
  userId: UserId;
  name: string;
  phone: string;
}

export interface ProfileView {
  id: UserId;
  name: string;
  emergencyContact: EmergencyContact | null;
  trustedContacts: TrustedContact[];
}

export interface SettingsView {
  id: UserId;
  themePreference: string;
  disguisedMode: boolean;
}

export type CheckInStatus = "pending" | "completed" | "missed";
export type RiskLevel = "low" | "medium" | "high";
export type CyclePhase = "menstrual" | "follicular" | "ovulatory" | "luteal";
export type EmotionType =
  | "happy"
  | "sad"
  | "anxious"
  | "calm"
  | "energetic"
  | "tired"
  | "angry"
  | "hopeful";
export type EmotionTag = string;

export interface LocationSnapshot {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: Timestamp;
}

export interface CheckInView {
  id: number;
  scheduledAt: Timestamp;
  status: CheckInStatus;
  location: LocationSnapshot | null;
}

export interface SosEventView {
  id: number;
  triggeredAt: Timestamp;
  location: LocationSnapshot | null;
  resolved: boolean;
}

export interface RiskZone {
  id: number;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  riskLevel: RiskLevel;
}

export interface CycleEntryView {
  id: number;
  startDate: Timestamp;
  cycleLength: number;
  currentPhase: CyclePhase;
}

export interface MoodLog {
  id: number;
  date: Timestamp;
  emotion: EmotionType;
  note: string | null;
}

export interface EmotionDetectionResult {
  emotion: EmotionType;
  confidence: number;
}

export interface JournalEntryView {
  id: number;
  createdAt: Timestamp;
  title: string | null;
  bodyEncrypted: EncryptedBlob;
  emotionTags: EmotionTag[];
  detectedEmotions: EmotionDetectionResult[];
}

export interface CopingToolLog {
  id: number;
  toolType: string;
  durationSeconds: number;
  usedAt: Timestamp;
}

export type ActiveTab = "home" | "safety" | "health" | "journal" | "settings";
