import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Heart, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuthContext } from "@/lib/auth";
import type { UserWithDetails } from "@shared/schema";

interface SignInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShowSignUp: () => void;
}

export default function SignInModal({ open, onOpenChange, onShowSignUp }: SignInModalProps) {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { toast } = useToast();
  const { login } = useAuthContext();

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response.json();
    },
    onSuccess: (data: { user: UserWithDetails }) => {
      login(data.user);
      onOpenChange(false);
      setLocation("/dashboard");
      toast({
        title: "Welcome back!",
        description: "You have successfully signed in.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Sign in failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  const quickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("demo123");
    loginMutation.mutate({ email: demoEmail, password: "demo123" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Heart className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">MediCare Pro</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            data-testid="button-close-modal"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@medicare.com"
                required
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                data-testid="input-password"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  data-testid="checkbox-remember"
                />
                <Label htmlFor="remember" className="text-sm">Remember me</Label>
              </div>
              <Button 
                variant="link" 
                className="text-sm p-0"
                data-testid="link-forgot-password"
              >
                Forgot password?
              </Button>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loginMutation.isPending}
              data-testid="button-submit-signin"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">Demo Accounts:</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <Button
                    variant="link"
                    className="p-0 h-auto text-primary"
                    onClick={() => quickLogin("doctor@demo.com")}
                    data-testid="button-demo-doctor"
                  >
                    doctor@demo.com
                  </Button>
                  <span className="text-muted-foreground">| Doctor</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <Button
                    variant="link"
                    className="p-0 h-auto text-primary"
                    onClick={() => quickLogin("patient@demo.com")}
                    data-testid="button-demo-patient"
                  >
                    patient@demo.com
                  </Button>
                  <span className="text-muted-foreground">| Patient</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <Button
                    variant="link"
                    className="p-0 h-auto text-primary"
                    onClick={() => quickLogin("desk@demo.com")}
                    data-testid="button-demo-frontdesk"
                  >
                    desk@demo.com
                  </Button>
                  <span className="text-muted-foreground">| Front Desk</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto text-primary"
                  onClick={onShowSignUp}
                  data-testid="button-show-signup"
                >
                  Sign up
                </Button>
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
