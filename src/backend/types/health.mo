import CommonTypes "common";

module {
  public type CyclePhase = { #menstrual; #follicular; #ovulatory; #luteal };
  public type EmotionType = { #happy; #sad; #anxious; #calm; #energetic };

  public type CycleEntry = {
    id : Nat;
    userId : CommonTypes.UserId;
    startDate : CommonTypes.Timestamp;
    cycleLength : Nat; // days
    var currentPhase : CyclePhase;
  };

  public type MoodLog = {
    id : Nat;
    userId : CommonTypes.UserId;
    date : CommonTypes.Timestamp;
    emotion : EmotionType;
    note : ?Text;
  };

  // AI-generated prediction cached per day
  public type DailyPrediction = {
    userId : CommonTypes.UserId;
    date : CommonTypes.Timestamp; // day-granularity key
    prediction : Text; // AI-generated energy/symptom text
  };

  // Personalized recommendation per cycle phase
  public type PhaseRecommendation = {
    userId : CommonTypes.UserId;
    phase : CyclePhase;
    suggestion : Text;
    updatedAt : CommonTypes.Timestamp;
  };

  // View type for CycleEntry
  public type CycleEntryView = {
    id : Nat;
    userId : CommonTypes.UserId;
    startDate : CommonTypes.Timestamp;
    cycleLength : Nat;
    currentPhase : CyclePhase;
  };
};
