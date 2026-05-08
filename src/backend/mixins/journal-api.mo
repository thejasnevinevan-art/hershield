import CommonTypes "../types/common";
import T "../types/journal";
import List "mo:core/List";
import Time "mo:core/Time";
import JournalLib "../lib/journal";

mixin (
  journalEntries : List.List<T.JournalEntry>,
  copingLogs : List.List<T.CopingToolLog>,
  nextJournalId : [var Nat],
  nextCopingLogId : [var Nat]
) {
  // --- Journal entries ---
  public shared ({ caller }) func addJournalEntry(
    title : ?Text,
    bodyEncrypted : CommonTypes.EncryptedBlob,
    emotionTags : [T.EmotionTag]
  ) : async Nat {
    let id = nextJournalId[0];
    JournalLib.addJournalEntry(journalEntries, id, caller, title, bodyEncrypted, emotionTags, Time.now());
    nextJournalId[0] += 1;
    id;
  };

  public shared ({ caller }) func updateJournalEntry(
    entryId : Nat,
    bodyEncrypted : ?CommonTypes.EncryptedBlob,
    emotionTags : ?[T.EmotionTag]
  ) : async Bool {
    JournalLib.updateJournalEntry(journalEntries, caller, entryId, bodyEncrypted, emotionTags);
  };

  public shared ({ caller }) func deleteJournalEntry(
    entryId : Nat
  ) : async Bool {
    JournalLib.deleteJournalEntry(journalEntries, caller, entryId);
  };

  public query ({ caller }) func listJournalEntries() : async [T.JournalEntryView] {
    JournalLib.listJournalEntries(journalEntries, caller);
  };

  // --- Emotion detection results ---
  public shared ({ caller }) func storeDetectedEmotions(
    entryId : Nat,
    detectedEmotions : [T.EmotionDetectionResult]
  ) : async Bool {
    JournalLib.storeDetectedEmotions(journalEntries, caller, entryId, detectedEmotions);
  };

  // --- Coping tools ---
  public shared ({ caller }) func logCopingTool(
    toolType : Text,
    durationSeconds : Nat
  ) : async Nat {
    let id = nextCopingLogId[0];
    JournalLib.logCopingTool(copingLogs, id, caller, toolType, durationSeconds, Time.now());
    nextCopingLogId[0] += 1;
    id;
  };

  public query ({ caller }) func listCopingToolLogs() : async [T.CopingToolLog] {
    JournalLib.listCopingToolLogs(copingLogs, caller);
  };
};
