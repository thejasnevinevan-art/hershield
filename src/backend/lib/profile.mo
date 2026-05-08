import CommonTypes "../types/common";
import T "../types/profile";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Array "mo:core/Array";

module {
  // --- Profile ---
  public func getProfile(
    profiles : List.List<T.Profile>,
    caller : CommonTypes.UserId
  ) : ?T.ProfileView {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) {
        ?{ id = p.id; name = p.name; emergencyContact = p.emergencyContact; trustedContacts = p.trustedContacts }
      };
      case null null;
    };
  };

  public func upsertProfile(
    profiles : List.List<T.Profile>,
    caller : CommonTypes.UserId,
    name : Text,
    emergencyContact : ?T.EmergencyContact
  ) : () {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) {
        p.name := name;
        p.emergencyContact := emergencyContact;
      };
      case null {
        profiles.add({ id = caller; var name; var emergencyContact; var trustedContacts = ([] : [T.TrustedContact]) });
      };
    };
  };

  public func addTrustedContact(
    profiles : List.List<T.Profile>,
    caller : CommonTypes.UserId,
    contact : T.TrustedContact
  ) : () {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) {
        p.trustedContacts := p.trustedContacts.concat([contact]);
      };
      case null {
        profiles.add({ id = caller; var name = ""; var emergencyContact = (null : ?T.EmergencyContact); var trustedContacts = [contact] });
      };
    };
  };

  public func removeTrustedContact(
    profiles : List.List<T.Profile>,
    caller : CommonTypes.UserId,
    contactUserId : CommonTypes.UserId
  ) : () {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) {
        p.trustedContacts := p.trustedContacts.filter(func(c) { not Principal.equal(c.userId, contactUserId) });
      };
      case null {};
    };
  };

  public func listTrustedContacts(
    profiles : List.List<T.Profile>,
    caller : CommonTypes.UserId
  ) : [T.TrustedContact] {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) p.trustedContacts;
      case null [];
    };
  };

  // --- Settings ---
  public func getSettings(
    settings : List.List<T.Settings>,
    caller : CommonTypes.UserId
  ) : ?T.SettingsView {
    switch (settings.find(func(s) { Principal.equal(s.id, caller) })) {
      case (?s) {
        ?{ id = s.id; themePreference = s.themePreference; disguisedMode = s.disguisedMode }
      };
      case null null;
    };
  };

  public func updateSettings(
    settings : List.List<T.Settings>,
    caller : CommonTypes.UserId,
    themePreference : ?Text,
    disguisedMode : ?Bool
  ) : () {
    switch (settings.find(func(s) { Principal.equal(s.id, caller) })) {
      case (?s) {
        switch (themePreference) { case (?t) s.themePreference := t; case null {} };
        switch (disguisedMode) { case (?d) s.disguisedMode := d; case null {} };
      };
      case null {
        let theme = switch (themePreference) { case (?t) t; case null "system" };
        let disguised = switch (disguisedMode) { case (?d) d; case null false };
        settings.add({ id = caller; var themePreference = theme; var disguisedMode = disguised });
      };
    };
  };
};
