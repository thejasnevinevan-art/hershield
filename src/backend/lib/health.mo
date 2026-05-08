import CommonTypes "../types/common";
import T "../types/health";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  // --- Cycle entries ---
  public func addCycleEntry(
    cycleEntries : List.List<T.CycleEntry>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    startDate : CommonTypes.Timestamp,
    cycleLength : Nat,
    currentPhase : T.CyclePhase
  ) : () {
    cycleEntries.add({ id = nextId; userId = caller; startDate; cycleLength; var currentPhase });
  };

  public func updateCyclePhase(
    cycleEntries : List.List<T.CycleEntry>,
    caller : CommonTypes.UserId,
    entryId : Nat,
    newPhase : T.CyclePhase
  ) : Bool {
    switch (cycleEntries.find(func(e) { e.id == entryId and Principal.equal(e.userId, caller) })) {
      case (?e) { e.currentPhase := newPhase; true };
      case null false;
    };
  };

  public func listCycleEntries(
    cycleEntries : List.List<T.CycleEntry>,
    caller : CommonTypes.UserId
  ) : [T.CycleEntryView] {
    cycleEntries
      .filter(func(e) { Principal.equal(e.userId, caller) })
      .map<T.CycleEntry, T.CycleEntryView>(func(e) {
        { id = e.id; userId = e.userId; startDate = e.startDate; cycleLength = e.cycleLength; currentPhase = e.currentPhase }
      })
      .toArray();
  };

  // --- Mood logs ---
  public func addMoodLog(
    moodLogs : List.List<T.MoodLog>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    date : CommonTypes.Timestamp,
    emotion : T.EmotionType,
    note : ?Text
  ) : () {
    moodLogs.add({ id = nextId; userId = caller; date; emotion; note });
  };

  public func listMoodLogs(
    moodLogs : List.List<T.MoodLog>,
    caller : CommonTypes.UserId
  ) : [T.MoodLog] {
    moodLogs
      .filter(func(m) { Principal.equal(m.userId, caller) })
      .toArray();
  };

  // --- Daily predictions (AI cache) ---
  public func storeDailyPrediction(
    predictions : List.List<T.DailyPrediction>,
    caller : CommonTypes.UserId,
    date : CommonTypes.Timestamp,
    prediction : Text
  ) : () {
    switch (predictions.findIndex(func(p) { Principal.equal(p.userId, caller) and p.date == date })) {
      case (?idx) {
        predictions.put(idx, { userId = caller; date; prediction });
      };
      case null {
        predictions.add({ userId = caller; date; prediction });
      };
    };
  };

  public func getDailyPrediction(
    predictions : List.List<T.DailyPrediction>,
    caller : CommonTypes.UserId,
    date : CommonTypes.Timestamp
  ) : ?Text {
    switch (predictions.find(func(p) { Principal.equal(p.userId, caller) and p.date == date })) {
      case (?p) ?p.prediction;
      case null null;
    };
  };

  // --- Phase recommendations ---
  public func storePhaseRecommendation(
    recommendations : List.List<T.PhaseRecommendation>,
    caller : CommonTypes.UserId,
    phase : T.CyclePhase,
    suggestion : Text,
    updatedAt : CommonTypes.Timestamp
  ) : () {
    switch (recommendations.findIndex(func(r) { Principal.equal(r.userId, caller) and r.phase == phase })) {
      case (?idx) {
        recommendations.put(idx, { userId = caller; phase; suggestion; updatedAt });
      };
      case null {
        recommendations.add({ userId = caller; phase; suggestion; updatedAt });
      };
    };
  };

  public func getPhaseRecommendation(
    recommendations : List.List<T.PhaseRecommendation>,
    caller : CommonTypes.UserId,
    phase : T.CyclePhase
  ) : ?Text {
    switch (recommendations.find(func(r) { Principal.equal(r.userId, caller) and r.phase == phase })) {
      case (?r) ?r.suggestion;
      case null null;
    };
  };
};
