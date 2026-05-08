import CommonTypes "../types/common";
import T "../types/health";
import List "mo:core/List";
import Time "mo:core/Time";
import HealthLib "../lib/health";

mixin (
  cycleEntries : List.List<T.CycleEntry>,
  moodLogs : List.List<T.MoodLog>,
  dailyPredictions : List.List<T.DailyPrediction>,
  phaseRecommendations : List.List<T.PhaseRecommendation>,
  nextCycleEntryId : [var Nat],
  nextMoodLogId : [var Nat]
) {
  // --- Cycle ---
  public shared ({ caller }) func addCycleEntry(
    startDate : CommonTypes.Timestamp,
    cycleLength : Nat,
    currentPhase : T.CyclePhase
  ) : async Nat {
    let id = nextCycleEntryId[0];
    HealthLib.addCycleEntry(cycleEntries, id, caller, startDate, cycleLength, currentPhase);
    nextCycleEntryId[0] += 1;
    id;
  };

  public shared ({ caller }) func updateCyclePhase(
    entryId : Nat,
    newPhase : T.CyclePhase
  ) : async Bool {
    HealthLib.updateCyclePhase(cycleEntries, caller, entryId, newPhase);
  };

  public query ({ caller }) func listCycleEntries() : async [T.CycleEntryView] {
    HealthLib.listCycleEntries(cycleEntries, caller);
  };

  // --- Mood ---
  public shared ({ caller }) func addMoodLog(
    date : CommonTypes.Timestamp,
    emotion : T.EmotionType,
    note : ?Text
  ) : async Nat {
    let id = nextMoodLogId[0];
    HealthLib.addMoodLog(moodLogs, id, caller, date, emotion, note);
    nextMoodLogId[0] += 1;
    id;
  };

  public query ({ caller }) func listMoodLogs() : async [T.MoodLog] {
    HealthLib.listMoodLogs(moodLogs, caller);
  };

  // --- Daily predictions ---
  public shared ({ caller }) func storeDailyPrediction(
    date : CommonTypes.Timestamp,
    prediction : Text
  ) : async () {
    HealthLib.storeDailyPrediction(dailyPredictions, caller, date, prediction);
  };

  public query ({ caller }) func getDailyPrediction(
    date : CommonTypes.Timestamp
  ) : async ?Text {
    HealthLib.getDailyPrediction(dailyPredictions, caller, date);
  };

  // --- Phase recommendations ---
  public shared ({ caller }) func storePhaseRecommendation(
    phase : T.CyclePhase,
    suggestion : Text
  ) : async () {
    let now = Time.now();
    HealthLib.storePhaseRecommendation(phaseRecommendations, caller, phase, suggestion, now);
  };

  public query ({ caller }) func getPhaseRecommendation(
    phase : T.CyclePhase
  ) : async ?Text {
    HealthLib.getPhaseRecommendation(phaseRecommendations, caller, phase);
  };
};
