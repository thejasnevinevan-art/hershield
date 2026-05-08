import { RiskLevel } from "@/backend.d";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddLocationSnapshot,
  useAddRiskZone,
  useConfirmCheckIn,
  useListCheckIns,
  useListRiskZones,
  useListSosEvents,
  useListTrustedContacts,
  useRecentLocations,
  useRemoveRiskZone,
  useResolveSos,
  useScheduleCheckIn,
  useTriggerSos,
} from "@/hooks/useSafetyQueries";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  Plus,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ── helpers ──────────────────────────────────────────────────────────────────
const RISK_STYLE: Record<RiskLevel, string> = {
  low: "bg-accent/20 text-accent border-accent/30",
  medium: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  high: "bg-destructive/20 text-destructive border-destructive/30",
};

function fmtTime(ts: bigint) {
  return new Date(Number(ts)).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type Section = "overview" | "checkins" | "zones" | "contacts";
const TABS: { id: Section; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "checkins", label: "Check-ins" },
  { id: "zones", label: "Risk Zones" },
  { id: "contacts", label: "Contacts" },
];

// ── main page ────────────────────────────────────────────────────────────────
export default function SafetyPage() {
  const [tab, setTab] = useState<Section>("overview");
  const [sosOpen, setSosOpen] = useState(false);
  const [resolveId, setResolveId] = useState<bigint | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locLoading, setLocLoading] = useState(false);

  // check-in scheduling
  const [ciTime, setCiTime] = useState("");

  // add risk zone form
  const [rzName, setRzName] = useState("");
  const [rzLat, setRzLat] = useState("");
  const [rzLng, setRzLng] = useState("");
  const [rzRadius, setRzRadius] = useState("200");
  const [rzLevel, setRzLevel] = useState<RiskLevel>(RiskLevel.medium);
  const [rzOpen, setRzOpen] = useState(false);

  const triggerSos = useTriggerSos();
  const resolveSos = useResolveSos();
  const { data: sosEvents, isLoading: sosLoading } = useListSosEvents();
  const scheduleCheckIn = useScheduleCheckIn();
  const confirmCheckIn = useConfirmCheckIn();
  const { data: checkIns, isLoading: ciLoading } = useListCheckIns();
  const addSnap = useAddLocationSnapshot();
  const { data: recentLocs, isLoading: locHistLoading } = useRecentLocations();
  const addZone = useAddRiskZone();
  const removeZone = useRemoveRiskZone();
  const { data: riskZones, isLoading: rzLoading } = useListRiskZones();
  const { data: contacts, isLoading: ctLoading } = useListTrustedContacts();

  const getLocation = useCallback(() => {
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocLoading(false);
      },
      () => {
        toast.error("Could not get location. Please enable permissions.");
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  // auto-fetch location on mount
  const hasFetched = useRef(false);
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      getLocation();
    }
  }, [getLocation]);

  function handleSosTrigger() {
    const loc = coords
      ? { lat: coords.lat, lng: coords.lng, timestamp: BigInt(Date.now()) }
      : null;
    triggerSos.mutate(loc, {
      onSuccess: () =>
        toast.error(
          "🚨 SOS triggered! Your emergency contacts have been alerted.",
          { duration: 6000 },
        ),
      onError: () => toast.error("Failed to trigger SOS. Try again."),
    });
  }

  function handleCaptureLocation() {
    if (!coords) {
      getLocation();
      return;
    }
    addSnap.mutate(
      { lat: coords.lat, lng: coords.lng, timestamp: BigInt(Date.now()) },
      {
        onSuccess: () => toast.success("📍 Location snapshot saved!"),
        onError: () => toast.error("Failed to save snapshot."),
      },
    );
  }

  function handleScheduleCheckIn() {
    if (!ciTime) {
      toast.warning("Pick a time first.");
      return;
    }
    const [h, m] = ciTime.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    scheduleCheckIn.mutate(
      {
        scheduledAt: BigInt(d.getTime()),
        location: coords
          ? { lat: coords.lat, lng: coords.lng, timestamp: BigInt(Date.now()) }
          : null,
      },
      {
        onSuccess: () => {
          toast.success("⏰ Check-in scheduled!");
          setCiTime("");
        },
        onError: () => toast.error("Failed to schedule check-in."),
      },
    );
  }

  function handleConfirmCheckIn(id: bigint) {
    confirmCheckIn.mutate(id, {
      onSuccess: (ok) =>
        ok
          ? toast.success("✅ Check-in confirmed!")
          : toast.error("Check-in not found."),
      onError: () => toast.error("Failed to confirm check-in."),
    });
  }

  function handleAddZone() {
    const lat = Number.parseFloat(rzLat);
    const lng = Number.parseFloat(rzLng);
    const radius = Number.parseFloat(rzRadius);
    if (
      !rzName ||
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      Number.isNaN(radius)
    ) {
      toast.warning("Fill in all fields with valid numbers.");
      return;
    }
    addZone.mutate(
      {
        name: rzName,
        centerLat: lat,
        centerLng: lng,
        radiusMeters: radius,
        riskLevel: rzLevel,
      },
      {
        onSuccess: () => {
          toast.success("Risk zone added.");
          setRzName("");
          setRzLat("");
          setRzLng("");
          setRzRadius("200");
          setRzOpen(false);
        },
        onError: () => toast.error("Failed to add zone."),
      },
    );
  }

  function handleRemoveZone(id: bigint) {
    removeZone.mutate(id, {
      onSuccess: () => toast.success("Zone removed."),
      onError: () => toast.error("Failed to remove zone."),
    });
  }

  return (
    <div className="flex flex-col pb-6" data-ocid="safety.page">
      <PageHeader
        title="Safety Hub"
        subtitle="Real-time protection & check-ins"
      />

      {/* SOS Button (always visible) */}
      <div className="flex flex-col items-center gap-2 py-5 px-4 bg-card/60">
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          data-ocid="safety.sos_button"
          aria-label="Trigger SOS emergency alert"
          className="relative h-24 w-24 rounded-full bg-destructive/90 shadow-lg hover:bg-destructive active:scale-95 transition-smooth flex flex-col items-center justify-center gap-1 text-destructive-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-destructive/50"
        >
          <span className="absolute inset-0 rounded-full border-4 border-destructive/40 animate-ping opacity-60" />
          <PhoneCall size={28} strokeWidth={2} />
          <span className="font-display font-black text-base tracking-widest">
            SOS
          </span>
        </button>
        <p className="text-xs text-muted-foreground">
          Hold to trigger emergency alert
        </p>
        {/* Location bar */}
        <div className="flex items-center gap-2 mt-1 px-3 py-2 bg-muted rounded-xl text-xs text-muted-foreground w-full max-w-xs">
          <MapPin size={12} className="text-primary shrink-0" />
          {locLoading ? (
            <Skeleton className="h-3 w-36" />
          ) : coords ? (
            <span className="truncate">
              {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              <span className="ml-1 text-muted-foreground/60">
                · shared with contacts
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={getLocation}
              className="text-primary underline-offset-2 hover:underline"
            >
              Tap to fetch location
            </button>
          )}
          <button
            type="button"
            onClick={getLocation}
            aria-label="Refresh location"
            className="ml-auto text-primary hover:text-primary/80 transition-colors"
          >
            <Navigation size={13} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-3">
        <div className="flex gap-1 bg-muted rounded-xl p-1 overflow-x-auto">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              data-ocid={`safety.${id}_tab`}
              className={`flex-1 min-w-fit py-2 px-3 rounded-lg text-xs font-medium transition-smooth whitespace-nowrap ${
                tab === id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* ── OVERVIEW ──────────────────────────────────── */}
        {tab === "overview" && (
          <>
            {/* Quick actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleCaptureLocation}
                disabled={addSnap.isPending}
                data-ocid="safety.snapshot_button"
                className="h-14 flex flex-col gap-1"
              >
                {addSnap.isPending ? (
                  <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                ) : (
                  <MapPin size={18} />
                )}
                <span className="text-xs">Save Location</span>
              </Button>
              <Button
                variant="outline"
                className="h-14 flex flex-col gap-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                onClick={() => setSosOpen(true)}
                data-ocid="safety.sos_open_modal_button"
              >
                <Phone size={18} />
                <span className="text-xs">SOS Settings</span>
              </Button>
            </div>

            {/* SOS History */}
            <div className="bg-card border border-border rounded-2xl p-4">
              <h3 className="font-display font-semibold text-foreground mb-3">
                SOS History
              </h3>
              {sosLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((k) => (
                    <Skeleton key={k} className="h-12 rounded-xl" />
                  ))}
                </div>
              ) : !sosEvents?.length ? (
                <EmptyState
                  icon={Shield}
                  title="No SOS events"
                  description="All clear. No emergency events recorded."
                  dataOcid="safety.sos_history.empty_state"
                />
              ) : (
                <ul className="space-y-2">
                  {sosEvents.map((ev, i) => (
                    <li
                      key={String(ev.id)}
                      className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
                      data-ocid={`safety.sos_event.item.${i + 1}`}
                    >
                      <div
                        className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                          ev.resolved ? "bg-accent/20" : "bg-destructive/20"
                        }`}
                      >
                        {ev.resolved ? (
                          <CheckCircle size={16} className="text-accent" />
                        ) : (
                          <AlertTriangle
                            size={16}
                            className="text-destructive"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {ev.resolved ? "Resolved" : "Active"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fmtTime(ev.triggeredAt)}
                        </p>
                        {ev.location && (
                          <p className="text-xs text-muted-foreground">
                            {ev.location.lat.toFixed(4)},{" "}
                            {ev.location.lng.toFixed(4)}
                          </p>
                        )}
                      </div>
                      {!ev.resolved && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0 text-xs"
                          onClick={() => setResolveId(ev.id)}
                          data-ocid={`safety.sos_resolve_button.${i + 1}`}
                        >
                          Resolve
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Location History */}
            <div className="bg-card border border-border rounded-2xl p-4">
              <h3 className="font-display font-semibold text-foreground mb-3">
                Recent Locations
              </h3>
              {locHistLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((k) => (
                    <Skeleton key={k} className="h-10 rounded-xl" />
                  ))}
                </div>
              ) : !recentLocs?.length ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No snapshots yet. Tap "Save Location" to record your first.
                </p>
              ) : (
                <ul className="space-y-2">
                  {recentLocs.map((loc, i) => (
                    <li
                      key={`${loc.lat.toFixed(4)}-${loc.lng.toFixed(4)}-${i}`}
                      className="flex items-center gap-3 py-1.5"
                      data-ocid={`safety.location.item.${i + 1}`}
                    >
                      <MapPin size={14} className="text-primary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground">
                          {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fmtTime(loc.timestamp)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {/* ── CHECK-INS ─────────────────────────────────── */}
        {tab === "checkins" && (
          <>
            {/* Schedule new */}
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <h3 className="font-display font-semibold text-foreground">
                Schedule Check-in
              </h3>
              <div className="space-y-2">
                <Label
                  htmlFor="ci-time"
                  className="text-xs text-muted-foreground"
                >
                  Check-in time
                </Label>
                <Input
                  id="ci-time"
                  type="time"
                  value={ciTime}
                  onChange={(e) => setCiTime(e.target.value)}
                  className="bg-muted border-0"
                  data-ocid="safety.checkin.input"
                />
              </div>
              <Button
                onClick={handleScheduleCheckIn}
                disabled={scheduleCheckIn.isPending || !ciTime}
                className="w-full"
                data-ocid="safety.checkin.submit_button"
              >
                {scheduleCheckIn.isPending ? (
                  <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                ) : (
                  <>
                    <Clock size={15} className="mr-2" />
                    Schedule Check-in
                  </>
                )}
              </Button>
            </div>

            {/* List */}
            {ciLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((k) => (
                  <Skeleton key={k} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : !checkIns?.length ? (
              <EmptyState
                icon={Clock}
                title="No check-ins"
                description="Schedule automated check-ins to keep your contacts informed of your safety."
                dataOcid="safety.checkins.empty_state"
              />
            ) : (
              <ul className="space-y-3">
                {checkIns.map((ci, i) => (
                  <li
                    key={String(ci.id)}
                    className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
                    data-ocid={`safety.checkin.item.${i + 1}`}
                  >
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                        ci.status === "confirmed"
                          ? "bg-accent/20"
                          : ci.status === "missed"
                            ? "bg-destructive/20"
                            : "bg-muted"
                      }`}
                    >
                      {ci.status === "confirmed" ? (
                        <CheckCircle size={20} className="text-accent" />
                      ) : ci.status === "missed" ? (
                        <AlertTriangle size={20} className="text-destructive" />
                      ) : (
                        <Clock size={20} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground capitalize">
                        {ci.status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {fmtTime(ci.scheduledAt)}
                      </p>
                      {ci.location && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin size={10} />
                          {ci.location.lat.toFixed(3)},{" "}
                          {ci.location.lng.toFixed(3)}
                        </p>
                      )}
                    </div>
                    {ci.status === "pending" && (
                      <Button
                        size="sm"
                        onClick={() => handleConfirmCheckIn(ci.id)}
                        disabled={confirmCheckIn.isPending}
                        data-ocid={`safety.checkin.confirm_button.${i + 1}`}
                        className="shrink-0 text-xs"
                      >
                        Confirm
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {/* ── RISK ZONES ────────────────────────────────── */}
        {tab === "zones" && (
          <>
            <Button
              variant="outline"
              className="w-full border-dashed"
              onClick={() => setRzOpen(!rzOpen)}
              data-ocid="safety.add_zone.toggle_button"
            >
              <Plus size={16} className="mr-2" />
              {rzOpen ? "Cancel" : "Add Risk Zone"}
            </Button>

            {rzOpen && (
              <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <h3 className="font-display font-semibold text-foreground">
                  New Risk Zone
                </h3>
                <div className="space-y-2">
                  <Label
                    htmlFor="rz-name"
                    className="text-xs text-muted-foreground"
                  >
                    Zone name
                  </Label>
                  <Input
                    id="rz-name"
                    placeholder="e.g. City Park at Night"
                    value={rzName}
                    onChange={(e) => setRzName(e.target.value)}
                    className="bg-muted border-0"
                    data-ocid="safety.add_zone.name_input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label
                      htmlFor="rz-lat"
                      className="text-xs text-muted-foreground"
                    >
                      Latitude
                    </Label>
                    <Input
                      id="rz-lat"
                      type="number"
                      step="0.0001"
                      placeholder="37.7749"
                      value={rzLat}
                      onChange={(e) => setRzLat(e.target.value)}
                      className="bg-muted border-0"
                      data-ocid="safety.add_zone.lat_input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label
                      htmlFor="rz-lng"
                      className="text-xs text-muted-foreground"
                    >
                      Longitude
                    </Label>
                    <Input
                      id="rz-lng"
                      type="number"
                      step="0.0001"
                      placeholder="-122.4194"
                      value={rzLng}
                      onChange={(e) => setRzLng(e.target.value)}
                      className="bg-muted border-0"
                      data-ocid="safety.add_zone.lng_input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label
                      htmlFor="rz-radius"
                      className="text-xs text-muted-foreground"
                    >
                      Radius (m)
                    </Label>
                    <Input
                      id="rz-radius"
                      type="number"
                      min="50"
                      max="5000"
                      value={rzRadius}
                      onChange={(e) => setRzRadius(e.target.value)}
                      className="bg-muted border-0"
                      data-ocid="safety.add_zone.radius_input"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label
                      htmlFor="rz-level"
                      className="text-xs text-muted-foreground"
                    >
                      Risk level
                    </Label>
                    <select
                      id="rz-level"
                      value={rzLevel}
                      onChange={(e) => setRzLevel(e.target.value as RiskLevel)}
                      className="w-full h-10 rounded-md bg-muted px-3 text-sm text-foreground border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      data-ocid="safety.add_zone.level_select"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <Button
                  onClick={handleAddZone}
                  disabled={addZone.isPending}
                  className="w-full"
                  data-ocid="safety.add_zone.submit_button"
                >
                  {addZone.isPending ? (
                    <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  ) : (
                    "Save Zone"
                  )}
                </Button>
              </div>
            )}

            {rzLoading ? (
              <div className="space-y-3">
                {[1, 2].map((k) => (
                  <Skeleton key={k} className="h-20 rounded-2xl" />
                ))}
              </div>
            ) : !riskZones?.length ? (
              <EmptyState
                icon={MapPin}
                title="No risk zones"
                description="Mark areas you want to avoid or monitor for safety."
                dataOcid="safety.zones.empty_state"
              />
            ) : (
              <ul className="space-y-3">
                {riskZones.map((zone, i) => (
                  <li
                    key={String(zone.id)}
                    className="bg-card border border-border rounded-2xl p-4"
                    data-ocid={`safety.risk_zone.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground truncate">
                          {zone.name}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {zone.radiusMeters}m radius
                        </p>
                      </div>
                      <Badge
                        className={`text-[10px] shrink-0 capitalize border ${RISK_STYLE[zone.riskLevel]}`}
                      >
                        {zone.riskLevel}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin size={10} />
                        {zone.centerLat.toFixed(4)}, {zone.centerLng.toFixed(4)}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemoveZone(zone.id)}
                        aria-label={`Delete zone ${zone.name}`}
                        disabled={removeZone.isPending}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
                        data-ocid={`safety.risk_zone.delete_button.${i + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {/* ── CONTACTS ──────────────────────────────────── */}
        {tab === "contacts" && (
          <>
            {ctLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((k) => (
                  <Skeleton key={k} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : !contacts?.length ? (
              <EmptyState
                icon={Users}
                title="No trusted contacts"
                description="Add trusted contacts in Settings so they can be alerted in emergencies."
                dataOcid="safety.contacts.empty_state"
              />
            ) : (
              <ul className="space-y-3">
                {contacts.map((ct, i) => (
                  <li
                    key={ct.name}
                    className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
                    data-ocid={`safety.contact.item.${i + 1}`}
                  >
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {ct.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {ct.name}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Phone size={10} />
                        {ct.phone}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border border-dashed border-border text-sm text-muted-foreground hover:text-foreground hover:border-border/80 transition-smooth"
              data-ocid="safety.contacts.settings_link"
              onClick={() =>
                toast.info("Open Settings to manage trusted contacts.")
              }
            >
              <ExternalLink size={14} />
              Edit contacts in Settings
            </button>
          </>
        )}
        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>

      {/* SOS Confirm Dialog */}
      <ConfirmDialog
        open={sosOpen}
        onOpenChange={setSosOpen}
        title="🚨 Trigger SOS?"
        description="This will immediately alert all your trusted emergency contacts with your current location. Only use in genuine emergencies."
        confirmLabel="Yes, Send SOS"
        cancelLabel="Cancel"
        onConfirm={handleSosTrigger}
        destructive
      />

      {/* Resolve SOS Dialog */}
      <ConfirmDialog
        open={resolveId !== null}
        onOpenChange={(open) => {
          if (!open) setResolveId(null);
        }}
        title="Mark SOS as Resolved?"
        description="Confirm that this emergency has been resolved and you are safe."
        confirmLabel="Mark Resolved"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (resolveId !== null) {
            resolveSos.mutate(resolveId, {
              onSuccess: () => toast.success("SOS marked as resolved."),
              onError: () => toast.error("Failed to resolve SOS."),
            });
            setResolveId(null);
          }
        }}
      />
    </div>
  );
}
