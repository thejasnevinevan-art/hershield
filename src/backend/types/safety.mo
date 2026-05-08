import CommonTypes "common";

module {
  public type CheckInStatus = { #pending; #confirmed; #missed };
  public type RiskLevel = { #low; #medium; #high };

  public type CheckIn = {
    id : Nat;
    userId : CommonTypes.UserId;
    scheduledAt : CommonTypes.Timestamp;
    var status : CheckInStatus;
    location : ?CommonTypes.LocationSnapshot;
  };

  public type SosEvent = {
    id : Nat;
    userId : CommonTypes.UserId;
    triggeredAt : CommonTypes.Timestamp;
    location : ?CommonTypes.LocationSnapshot;
    var resolved : Bool;
  };

  public type RiskZone = {
    id : Nat;
    userId : CommonTypes.UserId;
    name : Text;
    centerLat : Float;
    centerLng : Float;
    radiusMeters : Float;
    riskLevel : RiskLevel;
  };

  // Shared-safe view types
  public type CheckInView = {
    id : Nat;
    userId : CommonTypes.UserId;
    scheduledAt : CommonTypes.Timestamp;
    status : CheckInStatus;
    location : ?CommonTypes.LocationSnapshot;
  };

  public type SosEventView = {
    id : Nat;
    userId : CommonTypes.UserId;
    triggeredAt : CommonTypes.Timestamp;
    location : ?CommonTypes.LocationSnapshot;
    resolved : Bool;
  };
};
