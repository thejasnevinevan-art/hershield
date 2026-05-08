import CommonTypes "../types/common";
import T "../types/safety";
import List "mo:core/List";
import SafetyLib "../lib/safety";

mixin (
  locationSnapshots : List.List<(CommonTypes.UserId, CommonTypes.LocationSnapshot)>,
  checkIns : List.List<T.CheckIn>,
  sosEvents : List.List<T.SosEvent>,
  riskZones : List.List<T.RiskZone>,
  nextCheckInId : [var Nat],
  nextSosId : [var Nat],
  nextRiskZoneId : [var Nat]
) {
  // --- Location ---
  public shared ({ caller }) func addLocationSnapshot(
    lat : Float,
    lng : Float,
    timestamp : CommonTypes.Timestamp
  ) : async () {
    SafetyLib.addLocationSnapshot(locationSnapshots, caller, lat, lng, timestamp);
  };

  public query ({ caller }) func getRecentLocations(
    limit : Nat
  ) : async [CommonTypes.LocationSnapshot] {
    SafetyLib.getRecentLocations(locationSnapshots, caller, limit);
  };

  // --- Check-ins ---
  public shared ({ caller }) func scheduleCheckIn(
    scheduledAt : CommonTypes.Timestamp,
    location : ?CommonTypes.LocationSnapshot
  ) : async Nat {
    let id = nextCheckInId[0];
    SafetyLib.scheduleCheckIn(checkIns, id, caller, scheduledAt, location);
    nextCheckInId[0] += 1;
    id;
  };

  public shared ({ caller }) func confirmCheckIn(
    checkInId : Nat
  ) : async Bool {
    SafetyLib.confirmCheckIn(checkIns, caller, checkInId);
  };

  public query ({ caller }) func listCheckIns() : async [T.CheckInView] {
    SafetyLib.listCheckIns(checkIns, caller);
  };

  // --- SOS ---
  public shared ({ caller }) func triggerSos(
    location : ?CommonTypes.LocationSnapshot
  ) : async Nat {
    let id = nextSosId[0];
    SafetyLib.triggerSos(sosEvents, id, caller, location);
    nextSosId[0] += 1;
    id;
  };

  public shared ({ caller }) func resolveSos(
    sosId : Nat
  ) : async Bool {
    SafetyLib.resolveSos(sosEvents, caller, sosId);
  };

  public query ({ caller }) func listSosEvents() : async [T.SosEventView] {
    SafetyLib.listSosEvents(sosEvents, caller);
  };

  // --- Risk zones ---
  public shared ({ caller }) func addRiskZone(
    name : Text,
    centerLat : Float,
    centerLng : Float,
    radiusMeters : Float,
    riskLevel : T.RiskLevel
  ) : async Nat {
    let id = nextRiskZoneId[0];
    SafetyLib.addRiskZone(riskZones, id, caller, name, centerLat, centerLng, radiusMeters, riskLevel);
    nextRiskZoneId[0] += 1;
    id;
  };

  public shared ({ caller }) func removeRiskZone(
    zoneId : Nat
  ) : async Bool {
    SafetyLib.removeRiskZone(riskZones, caller, zoneId);
  };

  public query ({ caller }) func listRiskZones() : async [T.RiskZone] {
    SafetyLib.listRiskZones(riskZones, caller);
  };
};
