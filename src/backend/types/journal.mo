import CommonTypes "common";

module {
  public type EmotionTag = Text; // e.g. "joy", "fear", "sadness"

  public type EmotionDetectionResult = {
    emotion : EmotionTag;
    confidence : Float; // 0.0 – 1.0
  };

  // Internal type with var fields
  public type JournalEntry = {
    id : Nat;
    userId : CommonTypes.UserId;
    createdAt : CommonTypes.Timestamp;
    title : ?Text;
    var bodyEncrypted : CommonTypes.EncryptedBlob; // client-side encrypted
    var emotionTags : [EmotionTag];
    var detectedEmotions : [EmotionDetectionResult];
  };

  public type CopingToolLog = {
    id : Nat;
    userId : CommonTypes.UserId;
    toolType : Text; // e.g. "breathing", "journaling", "grounding"
    durationSeconds : Nat;
    usedAt : CommonTypes.Timestamp;
  };

  // Shared-safe view
  public type JournalEntryView = {
    id : Nat;
    userId : CommonTypes.UserId;
    createdAt : CommonTypes.Timestamp;
    title : ?Text;
    bodyEncrypted : CommonTypes.EncryptedBlob;
    emotionTags : [EmotionTag];
    detectedEmotions : [EmotionDetectionResult];
  };
};
