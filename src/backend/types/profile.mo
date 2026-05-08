import CommonTypes "common";

module {
  public type EmergencyContact = {
    name : Text;
    phone : Text;
    relationship : Text;
  };

  public type TrustedContact = {
    userId : CommonTypes.UserId;
    name : Text;
    phone : Text;
  };

  public type Profile = {
    id : CommonTypes.UserId;
    var name : Text;
    var emergencyContact : ?EmergencyContact;
    var trustedContacts : [TrustedContact];
  };

  public type Settings = {
    id : CommonTypes.UserId;
    var themePreference : Text; // e.g. "light" | "dark" | "system"
    var disguisedMode : Bool;
  };

  // Shared-safe variants (no var fields)
  public type ProfileView = {
    id : CommonTypes.UserId;
    name : Text;
    emergencyContact : ?EmergencyContact;
    trustedContacts : [TrustedContact];
  };

  public type SettingsView = {
    id : CommonTypes.UserId;
    themePreference : Text;
    disguisedMode : Bool;
  };
};
