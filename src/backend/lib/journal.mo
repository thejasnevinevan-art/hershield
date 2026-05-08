import CommonTypes "../types/common";
import T "../types/journal";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  // --- Journal entries ---
  public func addJournalEntry(
    entries : List.List<T.JournalEntry>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    title : ?Text,
    bodyEncrypted : CommonTypes.EncryptedBlob,
    emotionTags : [T.EmotionTag],
    createdAt : CommonTypes.Timestamp
  ) : () {
    entries.add({
      id = nextId;
      userId = caller;
      createdAt;
      title;
      var bodyEncrypted;
      var emotionTags;
      var detectedEmotions = ([] : [T.EmotionDetectionResult]);
    });
  };

  public func updateJournalEntry(
    entries : List.List<T.JournalEntry>,
    caller : CommonTypes.UserId,
    entryId : Nat,
    bodyEncrypted : ?CommonTypes.EncryptedBlob,
    emotionTags : ?[T.EmotionTag]
  ) : Bool {
    switch (entries.find(func(e) { e.id == entryId and Principal.equal(e.userId, caller) })) {
      case (?e) {
        switch (bodyEncrypted) { case (?b) e.bodyEncrypted := b; case null {} };
        switch (emotionTags) { case (?tags) e.emotionTags := tags; case null {} };
        true;
      };
      case null false;
    };
  };

  public func deleteJournalEntry(
    entries : List.List<T.JournalEntry>,
    caller : CommonTypes.UserId,
    entryId : Nat
  ) : Bool {
    switch (entries.findIndex(func(e) { e.id == entryId and Principal.equal(e.userId, caller) })) {
      case (?idx) {
        let size = entries.size();
        let last = entries.at(size - 1 : Nat);
        entries.put(idx, last);
        ignore entries.removeLast();
        true;
      };
      case null false;
    };
  };

  public func listJournalEntries(
    entries : List.List<T.JournalEntry>,
    caller : CommonTypes.UserId
  ) : [T.JournalEntryView] {
    let filtered = entries
      .filter(func(e) { Principal.equal(e.userId, caller) })
      .map<T.JournalEntry, T.JournalEntryView>(func(e) {
        {
          id = e.id;
          userId = e.userId;
          createdAt = e.createdAt;
          title = e.title;
          bodyEncrypted = e.bodyEncrypted;
          emotionTags = e.emotionTags;
          detectedEmotions = e.detectedEmotions;
        }
      });
    filtered.reverseInPlace();
    filtered.toArray();
  };

  // --- Emotion detection ---
  public func storeDetectedEmotions(
    entries : List.List<T.JournalEntry>,
    caller : CommonTypes.UserId,
    entryId : Nat,
    detectedEmotions : [T.EmotionDetectionResult]
  ) : Bool {
    switch (entries.find(func(e) { e.id == entryId and Principal.equal(e.userId, caller) })) {
      case (?e) { e.detectedEmotions := detectedEmotions; true };
      case null false;
    };
  };

  // --- Coping tool logs ---
  public func logCopingTool(
    copingLogs : List.List<T.CopingToolLog>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    toolType : Text,
    durationSeconds : Nat,
    usedAt : CommonTypes.Timestamp
  ) : () {
    copingLogs.add({ id = nextId; userId = caller; toolType; durationSeconds; usedAt });
  };

  public func listCopingToolLogs(
    copingLogs : List.List<T.CopingToolLog>,
    caller : CommonTypes.UserId
  ) : [T.CopingToolLog] {
    copingLogs
      .filter(func(l) { Principal.equal(l.userId, caller) })
      .toArray();
  };
};
