import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import SEOHead from "@/components/SEOHead";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, signIn, signUp, loading, resetPassword, updatePassword, resendConfirmation, isVerified } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [verificationPending, setVerificationPending] = useState(searchParams.get("verification") === "pending");
  const [mode, setMode] = useState<"auth" | "forgot" | "reset">(
    () => (searchParams.get("mode") === "reset" || window.location.hash.includes("type=recovery")) ? "reset" : "auth"
  );

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // Form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptNewsletter, setAcceptNewsletter] = useState(false);

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam === "reset" || window.location.hash.includes("type=recovery")) {
      setMode("reset");
    }
  }, [searchParams]);

  // Redirect if already logged in and verified (except for password reset)
  useEffect(() => {
    if (user && isVerified && !loading && mode !== "reset") {
      const params = new URLSearchParams(window.location.search);
      const returnTo = params.get('returnTo');

      if (returnTo) {
        navigate(returnTo);
      } else {
        navigate("/");
      }
    }
  }, [user, isVerified, loading, navigate, mode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    if (error && error.message.toLowerCase().includes("email not confirmed")) {
      setVerificationPending(true);
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.error("Les inscriptions publiques sont fermées pour le moment.");
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await resetPassword(forgotEmail);
    if (!error) {
      setMode("auth");
      setForgotEmail("");
    }
    setIsLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return;
    }
    setIsLoading(true);
    const { error } = await updatePassword(newPassword);
    if (!error) {
      setMode("auth");
      setNewPassword("");
      setConfirmPassword("");
    }
    setIsLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <SEOHead title="Chargement..." noIndex={true} />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Password reset form
  if (mode === "reset") {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 pt-[calc(2rem+env(safe-area-inset-top,0px))] pb-8">
        <SEOHead title="Nouveau mot de passe | Nomadly" description="Réinitialisez votre mot de passe." noIndex={true} />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Nouveau mot de passe</CardTitle>
            <CardDescription>
              Entrez votre nouveau mot de passe
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">Nouveau mot de passe</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                />
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-destructive">Les mots de passe ne correspondent pas</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || newPassword !== confirmPassword}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Mise à jour...
                  </>
                ) : (
                  "Mettre à jour le mot de passe"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Forgot password form
  if (mode === "forgot") {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 pt-[calc(2rem+env(safe-area-inset-top,0px))] pb-8">
        <SEOHead title="Mot de passe oublié | Nomadly" description="Récupérez l'accès à votre compte." noIndex={true} />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Mot de passe oublié</CardTitle>
            <CardDescription>
              Entrez votre email pour recevoir un lien de réinitialisation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="forgot-email">Email</Label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="votre@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi...
                  </>
                ) : (
                  "Envoyer le lien"
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setMode("auth")}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour à la connexion
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Verification pending view
  if (verificationPending) {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 pt-[calc(2rem+env(safe-area-inset-top,0px))] pb-8">
        <SEOHead title="Vérification en attente | Nomadly" description="Vérifiez votre boîte mail." noIndex={true} />
        <Card className="w-full max-w-md border-primary/20 shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
              <Mail className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Vérifiez votre boîte mail</CardTitle>
            <CardDescription className="text-base text-center">
              Un lien de confirmation a été envoyé à l'adresse suivante :
              <p className="font-bold text-foreground mt-2">{signupEmail || loginEmail || searchParams.get("email") || "votre email"}</p>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="bg-muted p-4 rounded-xl text-sm text-muted-foreground flex items-start gap-3 text-left">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <p>
                Vous devez cliquer sur le lien dans l'email pour activer votre compte Nomadly et accéder à toutes nos fonctionnalités.
              </p>
            </div>
            
            <div className="space-y-3">
              {(signupEmail || loginEmail) && (
                <Button
                  className="w-full h-12 rounded-xl"
                  disabled={isResending}
                  onClick={async () => {
                    setIsResending(true);
                    await resendConfirmation(signupEmail || loginEmail);
                    setIsResending(false);
                  }}
                >
                  {isResending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    "Renvoyer l'email de confirmation"
                  )}
                </Button>
              )}
              <Button 
                variant="outline" 
                className="w-full h-12 rounded-xl"
                onClick={() => setVerificationPending(false)}
              >
                Retour à la connexion
              </Button>
              <p className="text-xs text-muted-foreground">
                Vous n'avez pas reçu l'email ? Regardez dans vos spams ou attendez quelques minutes.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-start md:justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 pt-[calc(2rem+env(safe-area-inset-top,0px))] pb-20 overflow-y-auto overflow-x-hidden">
      <SEOHead title="Connexion / Inscription | Nomadly" description="Rejoignez la communauté Nomadly." noIndex={true} />
      
      <div className="w-full max-w-md flex justify-start mb-2">
        <Button 
          variant="ghost" 
          size="sm"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground h-10 px-3 rounded-lg"
          onClick={handleBack}
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
      </div>

      <Card className="w-full max-w-md shadow-lg border-primary/10 mb-8">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Nomadly</CardTitle>
          <CardDescription>
            Connectez-vous à votre espace Nomadly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-1">
              <TabsTrigger value="login">Connexion</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="votre@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    className="h-12 text-base w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Mot de passe</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    className="h-12 text-base w-full"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connexion...
                    </>
                  ) : (
                    "Se connecter"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => setMode("forgot")}
                >
                  Mot de passe oublié ?
                </Button>


              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname">Prénom</Label>
                    <Input
                      id="signup-firstname"
                      type="text"
                      placeholder="Jean"
                      value={signupFirstName}
                      onChange={(e) => setSignupFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname">Nom</Label>
                    <Input
                      id="signup-lastname"
                      type="text"
                      placeholder="Dupont"
                      value={signupLastName}
                      onChange={(e) => setSignupLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-phone">Numéro de téléphone (Optionnel)</Label>
                  <Input
                    id="signup-phone"
                    type="tel"
                    placeholder="06 12 34 56 78"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="votre@email.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Mot de passe</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum 6 caractères
                  </p>
                </div>

                {/* CGU Acceptance - Required */}
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="accept-terms"
                    checked={acceptTerms}
                    onCheckedChange={(checked) => setAcceptTerms(checked === true)}
                    required
                  />
                  <label htmlFor="accept-terms" className="text-sm text-muted-foreground leading-tight cursor-pointer">
                    J'accepte les{" "}
                    <Link to="/terms" target="_blank" className="text-primary underline hover:text-primary/80">
                      Conditions Générales d'Utilisation
                    </Link>
                    {" "}et la{" "}
                    <Link to="/privacy" target="_blank" className="text-primary underline hover:text-primary/80">
                      Politique de Confidentialité
                    </Link>
                    {" "}*
                  </label>
                </div>

                {/* Newsletter Opt-in - Optional */}
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="accept-newsletter"
                    checked={acceptNewsletter}
                    onCheckedChange={(checked) => setAcceptNewsletter(checked === true)}
                  />
                  <label htmlFor="accept-newsletter" className="text-sm text-muted-foreground leading-tight cursor-pointer">
                    Je souhaite recevoir les actualités et offres de Nomadly par email (optionnel)
                  </label>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || !acceptTerms}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Inscription...
                    </>
                  ) : (
                    "Créer un compte"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
