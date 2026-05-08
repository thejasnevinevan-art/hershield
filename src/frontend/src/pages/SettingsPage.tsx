import ConfirmDialog from "@/components/ConfirmDialog";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useSettings } from "@/hooks/use-settings";
import {
  useAddTrustedContactMutation,
  useRemoveTrustedContactMutation,
  useUpsertProfile,
} from "@/hooks/useProfileQueries";
import type { EmergencyContact, TrustedContact } from "@/types";
import {
  AlarmClock,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Moon,
  Phone,
  Plus,
  Save,
  Shield,
  ShieldCheck,
  Sun,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CHECK_IN_OPTIONS = [
  { label: "Daily", value: "daily" },
  { label: "Twice Daily", value: "twice-daily" },
  { label: "Every 4 hours", value: "4h" },
  { label: "Every 8 hours", value: "8h" },
  { label: "Every 12 hours", value: "12h" },
];

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="px-4 py-3 bg-muted/50 border-b border-border">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {title}
      </h2>
    </div>
  );
}

function SettingRow({
  icon: Icon,
  label,
  sub,
  ocid,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  sub: string;
  ocid: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className="w-full flex items-center justify-between px-4 py-4 hover:bg-muted/40 transition-colors duration-200"
      onClick={onClick}
      data-ocid={ocid}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} className="text-muted-foreground shrink-0" />
        <div className="text-left">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </div>
      <ChevronRight size={16} className="text-muted-foreground shrink-0" />
    </button>
  );
}

export default function SettingsPage() {
  const { data: settings, updateTheme, toggleDisguisedMode } = useSettings();
  const { data: profile } = useProfile();
  const { logout, principal } = useAuth();
  const upsertProfile = useUpsertProfile();
  const addTrustedContact = useAddTrustedContactMutation();
  const removeTrustedContact = useRemoveTrustedContactMutation();

  // Profile edit state
  const [displayName, setDisplayName] = useState(profile?.name ?? "");
  const [savingName, setSavingName] = useState(false);

  // Emergency contact state
  const [ecName, setEcName] = useState(profile?.emergencyContact?.name ?? "");
  const [ecPhone, setEcPhone] = useState(
    profile?.emergencyContact?.phone ?? "",
  );
  const [ecRelationship, setEcRelationship] = useState(
    profile?.emergencyContact?.relationship ?? "",
  );
  const [savingEc, setSavingEc] = useState(false);

  // Trusted contact add state
  const [tcName, setTcName] = useState("");
  const [tcPhone, setTcPhone] = useState("");
  const [addingTc, setAddingTc] = useState(false);

  // Auto check-in
  const [checkInInterval, setCheckInInterval] = useState("daily");

  // Dialogs
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [removeTcId, setRemoveTcId] = useState<string | null>(null);

  const isDark = settings?.themePreference === "dark";
  const isDisguised = settings?.disguisedMode ?? false;
  const trustedContacts: TrustedContact[] = profile?.trustedContacts ?? [];

  function handleToggleTheme() {
    updateTheme.mutate(isDark ? "light" : "dark", {
      onSuccess: () =>
        toast.success(`Switched to ${isDark ? "light" : "dark"} mode`),
    });
  }

  function handleToggleDisguise() {
    toggleDisguisedMode.mutate(undefined, {
      onSuccess: (s) =>
        toast.success(
          s.disguisedMode
            ? "Disguised mode enabled"
            : "Disguised mode disabled",
        ),
    });
  }

  function handleSaveName() {
    if (!displayName.trim()) {
      toast.error("Display name cannot be empty");
      return;
    }
    setSavingName(true);
    upsertProfile.mutate(
      {
        name: displayName.trim(),
        emergencyContact: profile?.emergencyContact ?? null,
      },
      {
        onSuccess: () => {
          setSavingName(false);
          toast.success("Display name updated");
        },
        onError: () => {
          setSavingName(false);
          toast.error("Failed to save display name.");
        },
      },
    );
  }

  function handleSaveEmergencyContact() {
    if (!ecName.trim() || !ecPhone.trim() || !ecRelationship.trim()) {
      toast.error("Please fill in all emergency contact fields");
      return;
    }
    setSavingEc(true);
    upsertProfile.mutate(
      {
        name: profile?.name ?? displayName.trim(),
        emergencyContact: {
          name: ecName.trim(),
          phone: ecPhone.trim(),
          relationship: ecRelationship.trim(),
        },
      },
      {
        onSuccess: () => {
          setSavingEc(false);
          toast.success("Emergency contact saved");
        },
        onError: () => {
          setSavingEc(false);
          toast.error("Failed to save emergency contact.");
        },
      },
    );
  }

  function handleAddTrustedContact() {
    if (!tcName.trim() || !tcPhone.trim()) {
      toast.error("Please enter name and phone for the trusted contact");
      return;
    }
    setAddingTc(true);
    addTrustedContact.mutate(
      { name: tcName.trim(), phone: tcPhone.trim() },
      {
        onSuccess: () => {
          setAddingTc(false);
          setTcName("");
          setTcPhone("");
          toast.success(`${tcName} added as trusted contact`);
        },
        onError: () => {
          setAddingTc(false);
          toast.error("Failed to add trusted contact.");
        },
      },
    );
  }

  function handleRemoveTrustedContact() {
    if (!removeTcId) return;
    const id = removeTcId;
    setRemoveTcId(null);
    removeTrustedContact.mutate(id, {
      onSuccess: () => toast.success("Trusted contact removed"),
      onError: () => toast.error("Failed to remove trusted contact."),
    });
  }

  function handleCopyPrincipal() {
    if (!principal) return;
    navigator.clipboard
      .writeText(principal)
      .then(() => toast.success("Principal copied to clipboard"));
  }

  function handleExportData() {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      profile: profile ?? null,
      settings: settings ?? null,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hershield-export.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully");
  }

  return (
    <div className="flex flex-col pb-8" data-ocid="settings.page">
      <PageHeader title="Settings" subtitle="Privacy, profile & preferences" />

      <div className="px-4 py-5 space-y-5">
        {/* ── Profile ──────────────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.profile_section"
        >
          <SectionHeader title="Profile" />

          {/* Avatar + Principal */}
          <div className="px-4 py-4 flex items-center gap-3 border-b border-border">
            <div className="h-12 w-12 rounded-full bg-primary/20 border-2 border-primary/30 flex items-center justify-center shrink-0">
              <User size={22} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground text-sm">
                {profile?.name ?? "—"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {principal
                  ? `${principal.slice(0, 12)}…${principal.slice(-6)}`
                  : "Not connected"}
              </p>
            </div>
            {principal && (
              <button
                type="button"
                aria-label="Copy principal"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                onClick={handleCopyPrincipal}
                data-ocid="settings.copy_principal_button"
              >
                <Copy size={15} />
              </button>
            )}
          </div>

          {/* Edit display name */}
          <div className="px-4 py-4 space-y-3">
            <Label
              htmlFor="display-name"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Display Name
            </Label>
            <div className="flex gap-2">
              <Input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="flex-1"
                data-ocid="settings.display_name_input"
              />
              <Button
                type="button"
                size="sm"
                onClick={handleSaveName}
                disabled={savingName}
                className="shrink-0"
                data-ocid="settings.save_name_button"
              >
                <Save size={14} className="mr-1.5" />
                {savingName ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        </section>

        {/* ── Emergency Contact ─────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.emergency_section"
        >
          <SectionHeader title="Emergency Contact" />

          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Phone size={14} className="text-primary" />
              <p className="text-xs text-muted-foreground">
                Alerted automatically during SOS events
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <Label
                  htmlFor="ec-name"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Full Name
                </Label>
                <Input
                  id="ec-name"
                  value={ecName}
                  onChange={(e) => setEcName(e.target.value)}
                  placeholder="Contact name"
                  data-ocid="settings.ec_name_input"
                />
              </div>
              <div>
                <Label
                  htmlFor="ec-phone"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Phone Number
                </Label>
                <Input
                  id="ec-phone"
                  value={ecPhone}
                  onChange={(e) => setEcPhone(e.target.value)}
                  placeholder="+1-555-0000"
                  type="tel"
                  data-ocid="settings.ec_phone_input"
                />
              </div>
              <div>
                <Label
                  htmlFor="ec-relationship"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Relationship
                </Label>
                <Input
                  id="ec-relationship"
                  value={ecRelationship}
                  onChange={(e) => setEcRelationship(e.target.value)}
                  placeholder="e.g. Mother, Sister, Friend"
                  data-ocid="settings.ec_relationship_input"
                />
              </div>
            </div>

            <Button
              type="button"
              className="w-full mt-1"
              size="sm"
              onClick={handleSaveEmergencyContact}
              disabled={savingEc}
              data-ocid="settings.save_ec_button"
            >
              <ShieldCheck size={14} className="mr-1.5" />
              {savingEc ? "Saving…" : "Save Emergency Contact"}
            </Button>
          </div>
        </section>

        {/* ── Trusted Contacts ──────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.trusted_section"
        >
          <SectionHeader title="Trusted Contacts" />

          {trustedContacts.length === 0 ? (
            <div
              className="px-4 py-6 text-center"
              data-ocid="trusted.empty_state"
            >
              <Shield
                size={28}
                className="mx-auto text-muted-foreground/50 mb-2"
              />
              <p className="text-sm text-muted-foreground">
                No trusted contacts added yet
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border" data-ocid="trusted.list">
              {trustedContacts.map((tc, idx) => (
                <li
                  key={tc.userId}
                  className="flex items-center justify-between px-4 py-3"
                  data-ocid={`trusted.item.${idx + 1}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0">
                      <User size={14} className="text-accent" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {tc.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tc.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${tc.name}`}
                    className="p-1.5 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                    onClick={() => setRemoveTcId(tc.userId)}
                    data-ocid={`trusted.delete_button.${idx + 1}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Add trusted contact */}
          <div className="px-4 py-4 border-t border-border space-y-2.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Add New
            </p>
            <div className="flex gap-2">
              <Input
                value={tcName}
                onChange={(e) => setTcName(e.target.value)}
                placeholder="Name"
                className="flex-1"
                data-ocid="trusted.name_input"
              />
              <Input
                value={tcPhone}
                onChange={(e) => setTcPhone(e.target.value)}
                placeholder="Phone"
                type="tel"
                className="flex-1"
                data-ocid="trusted.phone_input"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full border-primary/30 text-primary hover:bg-primary/10"
              onClick={handleAddTrustedContact}
              disabled={addingTc}
              data-ocid="trusted.add_button"
            >
              <UserPlus size={14} className="mr-1.5" />
              {addingTc ? "Adding…" : "Add Trusted Contact"}
            </Button>
          </div>
        </section>

        {/* ── Privacy & Display ─────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.display_section"
        >
          <SectionHeader title="Privacy & Display" />

          <div className="divide-y divide-border">
            {/* Theme toggle */}
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                {isDark ? (
                  <Moon size={18} className="text-primary" />
                ) : (
                  <Sun size={18} className="text-primary" />
                )}
                <div>
                  <Label
                    htmlFor="theme-toggle"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    {isDark ? "Dark Mode" : "Light Mode"}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Switch appearance
                  </p>
                </div>
              </div>
              <Switch
                id="theme-toggle"
                checked={isDark}
                onCheckedChange={handleToggleTheme}
                data-ocid="settings.theme_toggle"
              />
            </div>

            {/* Disguised mode */}
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                {isDisguised ? (
                  <EyeOff size={18} className="text-accent" />
                ) : (
                  <Eye size={18} className="text-muted-foreground" />
                )}
                <div>
                  <Label
                    htmlFor="disguise-toggle"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    Disguised Mode
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    App appears as "Daily Notes"
                  </p>
                </div>
              </div>
              <Switch
                id="disguise-toggle"
                checked={isDisguised}
                onCheckedChange={handleToggleDisguise}
                data-ocid="settings.disguise_toggle"
              />
            </div>
          </div>
        </section>

        {/* ── Auto Check-in ──────────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.checkin_section"
        >
          <SectionHeader title="Auto Check-in" />

          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <AlarmClock size={14} className="text-primary" />
              <p className="text-xs text-muted-foreground">
                How often should HerShield check-in with you?
              </p>
            </div>

            <div
              className="grid grid-cols-2 gap-2"
              data-ocid="settings.checkin_options"
            >
              {CHECK_IN_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCheckInInterval(opt.value)}
                  className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors duration-200 ${
                    checkInInterval === opt.value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted/40 text-muted-foreground border-border hover:bg-muted/70"
                  }`}
                  data-ocid={`settings.checkin_option_${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Privacy Actions ──────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.privacy_section"
        >
          <SectionHeader title="Privacy" />

          <div className="divide-y divide-border">
            <SettingRow
              icon={Download}
              label="Export My Data"
              sub="Download a JSON copy of your data"
              ocid="settings.export_button"
              onClick={handleExportData}
            />
            <SettingRow
              icon={Lock}
              label="End-to-End Encryption"
              sub="All journal entries are encrypted"
              ocid="settings.encryption_button"
              onClick={() =>
                toast.info("Your data is protected with end-to-end encryption")
              }
            />
          </div>
        </section>

        {/* ── Account ──────────────────────────────── */}
        <section
          className="bg-card border border-border rounded-2xl overflow-hidden"
          data-ocid="settings.account_section"
        >
          <SectionHeader title="Account" />

          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Version</span>
              <span className="text-xs font-mono text-foreground">v1.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Platform</span>
              <span className="text-xs text-foreground">Internet Computer</span>
            </div>
          </div>
        </section>

        <Separator />

        {/* Logout */}
        <Button
          variant="outline"
          className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 h-11"
          onClick={() => setLogoutDialogOpen(true)}
          data-ocid="settings.logout_button"
        >
          <LogOut size={16} className="mr-2" />
          Sign Out
        </Button>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>

      {/* Logout confirm */}
      <ConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Sign Out?"
        description="You will be logged out of your HerShield account."
        confirmLabel="Sign Out"
        onConfirm={logout}
        destructive
      />

      {/* Remove trusted contact confirm */}
      <ConfirmDialog
        open={!!removeTcId}
        onOpenChange={(open) => !open && setRemoveTcId(null)}
        title="Remove Contact?"
        description="This trusted contact will no longer receive your check-in updates."
        confirmLabel="Remove"
        onConfirm={handleRemoveTrustedContact}
        destructive
      />
    </div>
  );
}
