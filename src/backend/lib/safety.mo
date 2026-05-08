import CommonTypes "../types/common";
import T "../types/safety";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  // --- Location snapshots ---
  public func addLocationSnapshot(
    snapshotsByUser : List.List<(CommonTypes.UserId, CommonTypes.LocationSnapshot)>,
    caller : CommonTypes.UserId,
    lat : Float,
    lng : Float,
    timestamp : CommonTypes.Timestamp
  ) : () {
    let snap : CommonTypes.LocationSnapshot = { lat; lng; timestamp };
    snapshotsByUser.add((caller, snap));
  };

  public func getRecentLocations(
    snapshotsByUser : List.List<(CommonTypes.UserId, CommonTypes.LocationSnapshot)>,
    caller : CommonTypes.UserId,
    limit : Nat
  ) : [CommonTypes.LocationSnapshot] {
    let all = snapshotsByUser
      .filter(func((uid, _)) { Principal.equal(uid, caller) })
      .map<(CommonTypes.UserId, CommonTypes.LocationSnapshot), CommonTypes.LocationSnapshot>(func((_, snap)) { snap });
    let size = all.size();
    if (size <= limit) {
      all.toArray();
    } else {
      all.sliceToArray(size - limit : Nat, size);
    };
  };

  // --- Check-ins ---
  public func scheduleCheckIn(
    checkIns : List.List<T.CheckIn>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    scheduledAt : CommonTypes.Timestamp,
    location : ?CommonTypes.LocationSnapshot
  ) : () {
    checkIns.add({ id = nextId; userId = caller; scheduledAt; var status = (#pending : T.CheckInStatus); location });
  };

  public func confirmCheckIn(
    checkIns : List.List<T.CheckIn>,
    caller : CommonTypes.UserId,
    checkInId : Nat
  ) : Bool {
    switch (checkIns.find(func(c) { c.id == checkInId and Principal.equal(c.userId, caller) })) {
      case (?c) { c.status := #confirmed; true };
      case null false;
    };
  };

  public func listCheckIns(
    checkIns : List.List<T.CheckIn>,
    caller : CommonTypes.UserId
  ) : [T.CheckInView] {
    checkIns
      .filter(func(c) { Principal.equal(c.userId, caller) })
      .map<T.CheckIn, T.CheckInView>(func(c) {
        { id = c.id; userId = c.userId; scheduledAt = c.scheduledAt; status = c.status; location = c.location }
      })
      .toArray();
  };

  // --- SOS events ---
  public func triggerSos(
    sosEvents : List.List<T.SosEvent>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    location : ?CommonTypes.LocationSnapshot
  ) : () {
    sosEvents.add({ id = nextId; userId = caller; triggeredAt = Time.now(); location; var resolved = false });
  };

  public func resolveSos(
    sosEvents : List.List<T.SosEvent>,
    caller : CommonTypes.UserId,
    sosId : Nat
  ) : Bool {
    switch (sosEvents.find(func(e) { e.id == sosId and Principal.equal(e.userId, caller) })) {
      case (?e) { e.resolved := true; true };
      case null false;
    };
  };

  public func listSosEvents(
    sosEvents : List.List<T.SosEvent>,
    caller : CommonTypes.UserId
  ) : [T.SosEventView] {
    sosEvents
      .filter(func(e) { Principal.equal(e.userId, caller) })
      .map<T.SosEvent, T.SosEventView>(func(e) {
        { id = e.id; userId = e.userId; triggeredAt = e.triggeredAt; location = e.location; resolved = e.resolved }
      })
      .toArray();
  };

  // --- Risk zones ---
  public func addRiskZone(
    riskZones : List.List<T.RiskZone>,
    nextId : Nat,
    caller : CommonTypes.UserId,
    name : Text,
    centerLat : Float,
    centerLng : Float,
    radiusMeters : Float,
    riskLevel : T.RiskLevel
  ) : () {
    riskZones.add({ id = nextId; userId = caller; name; centerLat; centerLng; radiusMeters; riskLevel });
  };

  public func removeRiskZone(
    riskZones : List.List<T.RiskZone>,
    caller : CommonTypes.UserId,
    zoneId : Nat
  ) : Bool {
    switch (riskZones.findIndex(func(z) { z.id == zoneId and Principal.equal(z.userId, caller) })) {
      case (?idx) {
        let size = riskZones.size();
        let last = riskZones.at(size - 1 : Nat);
        riskZones.put(idx, last);
        ignore riskZones.removeLast();
        true;
      };
      case null false;
    };
  };

  public func listRiskZones(
    riskZones : List.List<T.RiskZone>,
    caller : CommonTypes.UserId
  ) : [T.RiskZone] {
    riskZones
      .filter(func(z) { Principal.equal(z.userId, caller) })
      .toArray();
  };
};
