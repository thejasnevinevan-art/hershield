import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface CopingToolLog {
    id: bigint;
    usedAt: Timestamp;
    userId: UserId;
    durationSeconds: bigint;
    toolType: string;
}
export interface RiskZone {
    id: bigint;
    userId: UserId;
    name: string;
    radiusMeters: number;
    centerLat: number;
    centerLng: number;
    riskLevel: RiskLevel;
}
export interface EmergencyContact {
    relationship: string;
    name: string;
    phone: string;
}
export interface CycleEntryView {
    id: bigint;
    currentPhase: CyclePhase;
    userId: UserId;
    cycleLength: bigint;
    startDate: Timestamp;
}
export interface JournalEntryView {
    id: bigint;
    title?: string;
    emotionTags: Array<EmotionTag>;
    userId: UserId;
    createdAt: Timestamp;
    bodyEncrypted: EncryptedBlob;
    detectedEmotions: Array<EmotionDetectionResult>;
}
export interface ProfileView {
    id: UserId;
    name: string;
    trustedContacts: Array<TrustedContact>;
    emergencyContact?: EmergencyContact;
}
export type UserId = Principal;
export type EmotionTag = string;
export interface SettingsView {
    id: UserId;
    disguisedMode: boolean;
    themePreference: string;
}
export interface SosEventView {
    id: bigint;
    resolved: boolean;
    userId: UserId;
    triggeredAt: Timestamp;
    location?: LocationSnapshot;
}
export interface MoodLog {
    id: bigint;
    emotion: EmotionType;
    userId: UserId;
    date: Timestamp;
    note?: string;
}
export type EncryptedBlob = Uint8Array;
export interface EmotionDetectionResult {
    emotion: EmotionTag;
    confidence: number;
}
export interface LocationSnapshot {
    lat: number;
    lng: number;
    timestamp: Timestamp;
}
export interface CheckInView {
    id: bigint;
    status: CheckInStatus;
    userId: UserId;
    location?: LocationSnapshot;
    scheduledAt: Timestamp;
}
export interface TrustedContact {
    userId: UserId;
    name: string;
    phone: string;
}
export enum CheckInStatus {
    pending = "pending",
    missed = "missed",
    confirmed = "confirmed"
}
export enum CyclePhase {
    follicular = "follicular",
    ovulatory = "ovulatory",
    menstrual = "menstrual",
    luteal = "luteal"
}
export enum EmotionType {
    sad = "sad",
    anxious = "anxious",
    happy = "happy",
    calm = "calm",
    energetic = "energetic"
}
export enum RiskLevel {
    low = "low",
    high = "high",
    medium = "medium"
}
export interface backendInterface {
    addCycleEntry(startDate: Timestamp, cycleLength: bigint, currentPhase: CyclePhase): Promise<bigint>;
    addJournalEntry(title: string | null, bodyEncrypted: EncryptedBlob, emotionTags: Array<EmotionTag>): Promise<bigint>;
    addLocationSnapshot(lat: number, lng: number, timestamp: Timestamp): Promise<void>;
    addMoodLog(date: Timestamp, emotion: EmotionType, note: string | null): Promise<bigint>;
    addRiskZone(name: string, centerLat: number, centerLng: number, radiusMeters: number, riskLevel: RiskLevel): Promise<bigint>;
    addTrustedContact(contact: TrustedContact): Promise<void>;
    confirmCheckIn(checkInId: bigint): Promise<boolean>;
    deleteJournalEntry(entryId: bigint): Promise<boolean>;
    getDailyPrediction(date: Timestamp): Promise<string | null>;
    getMyProfile(): Promise<ProfileView | null>;
    getMySettings(): Promise<SettingsView | null>;
    getPhaseRecommendation(phase: CyclePhase): Promise<string | null>;
    getRecentLocations(limit: bigint): Promise<Array<LocationSnapshot>>;
    listCheckIns(): Promise<Array<CheckInView>>;
    listCopingToolLogs(): Promise<Array<CopingToolLog>>;
    listCycleEntries(): Promise<Array<CycleEntryView>>;
    listJournalEntries(): Promise<Array<JournalEntryView>>;
    listMoodLogs(): Promise<Array<MoodLog>>;
    listRiskZones(): Promise<Array<RiskZone>>;
    listSosEvents(): Promise<Array<SosEventView>>;
    listTrustedContacts(): Promise<Array<TrustedContact>>;
    logCopingTool(toolType: string, durationSeconds: bigint): Promise<bigint>;
    removeRiskZone(zoneId: bigint): Promise<boolean>;
    removeTrustedContact(contactUserId: UserId): Promise<void>;
    resolveSos(sosId: bigint): Promise<boolean>;
    scheduleCheckIn(scheduledAt: Timestamp, location: LocationSnapshot | null): Promise<bigint>;
    storeDailyPrediction(date: Timestamp, prediction: string): Promise<void>;
    storeDetectedEmotions(entryId: bigint, detectedEmotions: Array<EmotionDetectionResult>): Promise<boolean>;
    storePhaseRecommendation(phase: CyclePhase, suggestion: string): Promise<void>;
    triggerSos(location: LocationSnapshot | null): Promise<bigint>;
    updateCyclePhase(entryId: bigint, newPhase: CyclePhase): Promise<boolean>;
    updateJournalEntry(entryId: bigint, bodyEncrypted: EncryptedBlob | null, emotionTags: Array<EmotionTag> | null): Promise<boolean>;
    updateSettings(themePreference: string | null, disguisedMode: boolean | null): Promise<void>;
    upsertProfile(name: string, emergencyContact: EmergencyContact | null): Promise<void>;
}
