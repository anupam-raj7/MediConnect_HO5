import { useState } from "react";
import { useLocation } from "wouter";
import { Heart, Bell, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthContext } from "@/lib/auth";

export default function Navbar() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuthContext();
  const [notifications] = useState(3); // Mock notification count

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setLocation("/dashboard")}
            data-testid="link-home"
          >
            <Heart className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">MediCare Pro</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground" data-testid="text-welcome">
              Welcome, {user.firstName} {user.lastName}
            </span>
            
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-green-600" data-testid="status-online">Online</span>
            </div>
            
            <div className="relative">
              <Button 
                variant="ghost" 
                size="icon"
                data-testid="button-notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center p-0 text-xs"
                    data-testid="badge-notification-count"
                  >
                    {notifications}
                  </Badge>
                )}
              </Button>
            </div>
            
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
