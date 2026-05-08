import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Lock, Shield, Star } from "lucide-react";

const features = [
  { icon: Shield, text: "Real-time safety alerts & SOS" },
  { icon: Lock, text: "End-to-end encrypted journal" },
  { icon: Star, text: "AI-powered cycle & mood insights" },
];

export default function LoginPage() {
  const { login, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-48 h-48 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 max-w-sm w-full">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center">
              <Shield size={38} className="text-primary fill-primary/30" />
            </div>
            <div className="absolute -inset-2 rounded-full border border-primary/20 animate-pulse" />
          </div>
          <div className="text-center">
            <h1 className="font-display font-bold text-3xl text-foreground tracking-tight">
              HerShield
            </h1>
            <div className="mt-1 h-0.5 w-12 mx-auto rounded-full bg-primary" />
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Your AI-powered companion for safety,
              <br />
              health, and personal growth.
            </p>
          </div>
        </div>

        {/* Hero image */}
        <div className="w-full rounded-2xl overflow-hidden border border-border shadow-lg">
          <img
            src="/assets/generated/hero-shield.dim_800x600.png"
            alt="HerShield — protective safety shield illustration"
            className="w-full h-40 object-cover object-center"
          />
        </div>

        {/* Feature list */}
        <ul className="w-full space-y-3">
          {features.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-3 bg-card rounded-xl px-4 py-3 border border-border"
            >
              <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                <Icon size={16} className="text-primary" />
              </div>
              <span className="text-sm text-foreground font-medium">
                {text}
              </span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <div className="w-full space-y-3">
          <Button
            className="w-full h-12 font-display font-semibold text-base"
            onClick={login}
            disabled={isLoading}
            data-ocid="login.submit_button"
          >
            {isLoading ? "Connecting…" : "Get Started with Internet Identity"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Your data is encrypted and private. We never share it.
          </p>
        </div>

        {/* Footer branding */}
        <p className="text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()}. Built by Z1 Developers
        </p>
      </div>
    </div>
  );
}
