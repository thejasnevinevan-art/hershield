module {
  public type UserId = Principal;
  public type Timestamp = Int;
  public type EncryptedBlob = Blob;

  // Shared location snapshot (no var fields — safe for API boundary)
  public type LocationSnapshot = {
    lat : Float;
    lng : Float;
    timestamp : Timestamp;
  };
};
