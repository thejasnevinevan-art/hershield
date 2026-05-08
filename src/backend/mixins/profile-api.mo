import CommonTypes "../types/common";
import T "../types/profile";
import List "mo:core/List";
import ProfileLib "../lib/profile";

mixin (
  profiles : List.List<T.Profile>,
  settings : List.List<T.Settings>
) {
  // --- Profile endpoints ---
  public shared ({ caller }) func getMyProfile() : async ?T.ProfileView {
    ProfileLib.getProfile(profiles, caller);
  };

  public shared ({ caller }) func upsertProfile(
    name : Text,
    emergencyContact : ?T.EmergencyContact
  ) : async () {
    ProfileLib.upsertProfile(profiles, caller, name, emergencyContact);
  };

  public shared ({ caller }) func addTrustedContact(
    contact : T.TrustedContact
  ) : async () {
    ProfileLib.addTrustedContact(profiles, caller, contact);
  };

  public shared ({ caller }) func removeTrustedContact(
    contactUserId : CommonTypes.UserId
  ) : async () {
    ProfileLib.removeTrustedContact(profiles, caller, contactUserId);
  };

  public query ({ caller }) func listTrustedContacts() : async [T.TrustedContact] {
    ProfileLib.listTrustedContacts(profiles, caller);
  };

  // --- Settings endpoints ---
  public query ({ caller }) func getMySettings() : async ?T.SettingsView {
    ProfileLib.getSettings(settings, caller);
  };

  public shared ({ caller }) func updateSettings(
    themePreference : ?Text,
    disguisedMode : ?Bool
  ) : async () {
    ProfileLib.updateSettings(settings, caller, themePreference, disguisedMode);
  };
};
