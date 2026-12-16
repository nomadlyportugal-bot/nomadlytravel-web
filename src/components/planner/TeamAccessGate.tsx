import React, { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Lock, Unlock, Compass, Users, Star, Mail, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NomaMascot } from "./NomaMascot";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const TEAM_STORAGE_KEY = "nomadly_team_preview_unlocked";
// SHA-256 hash of the team access code (overridable via VITE_TEAM_ACCESS_HASH)
const DEFAULT_TEAM_HASH = "6370a06e71dfc41748ce38b1343cdf121eceb027fbec682993cbb55367ca140d";
const AUTHORIZED_TEAM_EMAILS = [
  "chauvet.salomon.franck@gmail.com",
  "salomon.franck.84@gmail.com",
];

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const TeamAccessGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isNative = Capacitor.isNativePlatform();
  const isLocalPreview =
    typeof window !== "undefined" &&
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost");
  const facadeDisabled = import.meta.env.VITE_DISABLE_FACADE === "true";

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (isNative || facadeDisabled) return true;
    try {
      return localStorage.getItem(TEAM_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginMode, setLoginMode] = useState<"email" | "code">("email");
  const [accessCode, setAccessCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Auto-unlock if already logged in via Supabase
  useEffect(() => {
    if (unlocked || isNative) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        localStorage.setItem(TEAM_STORAGE_KEY, "true");
        setUnlocked(true);
      }
    });
  }, [unlocked, isNative]);

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const expectedHash = (import.meta.env.VITE_TEAM_ACCESS_HASH as string) || DEFAULT_TEAM_HASH;
      const enteredHash = await sha256Hex(accessCode.trim());
      if (enteredHash === expectedHash) {
        localStorage.setItem(TEAM_STORAGE_KEY, "true");
        setUnlocked(true);
        setShowLoginModal(false);
        setAccessCode("");
        toast.success("Accès équipe activé");
      } else {
        toast.error("Code d'accès invalide.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupabaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      localStorage.setItem(TEAM_STORAGE_KEY, "true");
      setUnlocked(true);
      setShowLoginModal(false);
      toast.success("Connexion développeur réussie");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLock = () => {
    localStorage.removeItem(TEAM_STORAGE_KEY);
    setUnlocked(false);
    toast.info("Façade publique réactivée");
  };

  if (unlocked) {
    return (
      <>
        {children}
        {!isNative && !facadeDisabled && (
          <button
            type="button"
            onClick={handleLock}
            className="fixed bottom-20 md:bottom-4 right-4 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-semibold backdrop-blur-md shadow-lg border border-white/10 transition-all"
            title="Revenir sur la façade publique"
          >
            <Unlock className="w-3 h-3 text-emerald-400" />
            <span>{isLocalPreview ? "Aperçu équipe (verrouiller)" : "Mode équipe"}</span>
          </button>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Minimal Header */}
      <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <span className="text-2xl font-black tracking-tighter text-primary">Nomadly</span>
        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
          Nouvelle version en préparation
        </span>
      </header>

      {/* Main Coming Soon Content */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-2xl w-full text-center space-y-8">
          <div className="flex justify-center">
            <NomaMascot withMom size="lg" className="w-56 h-36" />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Prépare, vis et garde tes voyages,{" "}
              <span className="text-primary">en famille.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
              Nomadly fait peau neuve : checklist intelligente « Qui prend quoi ? », mode enfants avec Noma, budget partagé et GPS de route.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-left pt-2">
            <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm space-y-2">
              <Users className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-sm text-slate-900">Qui prend quoi ?</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Liste adaptée au vélo, van ou rando, répartie entre chaque participant.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm space-y-2">
              <Star className="w-5 h-5 text-amber-500" />
              <h2 className="font-bold text-sm text-slate-900">Mode Noma enfants</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Les enfants préparent leur sacoche en jouant, reliée aux parents.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm space-y-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-sm text-slate-900">GPS & Tribu</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Navigation dédiée et communauté de familles voyageuses.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="mailto:nomadly.portugal@gmail.com"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary text-white text-sm font-bold shadow-md hover:bg-primary/90 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Nous contacter
            </a>
          </div>
        </div>
      </main>

      {/* Discreet Footer with Developer Login Trigger */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-400">
        <span>© {new Date().getFullYear()} Nomadly</span>
        <button
          type="button"
          onClick={() => setShowLoginModal(true)}
          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <Lock className="w-3 h-3" />
          <span>Accès développeur</span>
        </button>
      </footer>

      {/* Discreet Developer Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary font-extrabold text-sm">
                <Lock className="w-4 h-4" />
                <span>Accès développeur</span>
              </div>
              <p className="text-xs text-slate-500">
                Connexion réservée pour consulter les modifications en ligne.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setLoginMode("email")}
                className={`py-1.5 rounded-lg transition-colors ${
                  loginMode === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => setLoginMode("code")}
                className={`py-1.5 rounded-lg transition-colors ${
                  loginMode === "code" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                }`}
              >
                Code accès
              </button>
            </div>

            {loginMode === "code" ? (
              <form onSubmit={handleCodeSubmit} className="space-y-3">
                <Input
                  type="password"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="Code développeur"
                  className="h-11 rounded-xl"
                  autoFocus
                  required
                />
                <Button type="submit" disabled={submitting} className="w-full h-11 rounded-xl font-bold">
                  {submitting ? "Vérification..." : "Se connecter"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSupabaseSubmit} className="space-y-3">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="h-11 rounded-xl"
                  autoFocus
                  required
                />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mot de passe"
                  className="h-11 rounded-xl"
                  required
                />
                <Button type="submit" disabled={submitting} className="w-full h-11 rounded-xl font-bold">
                  {submitting ? "Connexion..." : "Se connecter"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
