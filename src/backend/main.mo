import List "mo:core/List";
import ProfileTypes "types/profile";
import SafetyTypes "types/safety";
import HealthTypes "types/health";
import JournalTypes "types/journal";
import CommonTypes "types/common";
import ProfileApi "mixins/profile-api";
import SafetyApi "mixins/safety-api";
import HealthApi "mixins/health-api";
import JournalApi "mixins/journal-api";

actor {
  // --- Profile & Settings state ---
  let profiles = List.empty<ProfileTypes.Profile>();
  let settings = List.empty<ProfileTypes.Settings>();

  // --- Safety state ---
  let locationSnapshots = List.empty<(CommonTypes.UserId, CommonTypes.LocationSnapshot)>();
  let checkIns = List.empty<SafetyTypes.CheckIn>();
  let sosEvents = List.empty<SafetyTypes.SosEvent>();
  let riskZones = List.empty<SafetyTypes.RiskZone>();
  let nextCheckInId : [var Nat] = [var 0];
  let nextSosId : [var Nat] = [var 0];
  let nextRiskZoneId : [var Nat] = [var 0];

  // --- Health state ---
  let cycleEntries = List.empty<HealthTypes.CycleEntry>();
  let moodLogs = List.empty<HealthTypes.MoodLog>();
  let dailyPredictions = List.empty<HealthTypes.DailyPrediction>();
  let phaseRecommendations = List.empty<HealthTypes.PhaseRecommendation>();
  let nextCycleEntryId : [var Nat] = [var 0];
  let nextMoodLogId : [var Nat] = [var 0];

  // --- Journal state ---
  let journalEntries = List.empty<JournalTypes.JournalEntry>();
  let copingLogs = List.empty<JournalTypes.CopingToolLog>();
  let nextJournalId : [var Nat] = [var 0];
  let nextCopingLogId : [var Nat] = [var 0];

  // --- Include mixins ---
  include ProfileApi(profiles, settings);
  include SafetyApi(
    locationSnapshots,
    checkIns,
    sosEvents,
    riskZones,
    nextCheckInId,
    nextSosId,
    nextRiskZoneId
  );
  include HealthApi(
    cycleEntries,
    moodLogs,
    dailyPredictions,
    phaseRecommendations,
    nextCycleEntryId,
    nextMoodLogId
  );
  include JournalApi(
    journalEntries,
    copingLogs,
    nextJournalId,
    nextCopingLogId
  );
};

