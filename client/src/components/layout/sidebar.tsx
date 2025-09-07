import { useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  FileText, 
  CreditCard, 
  UserPlus, 
  MessageSquare, 
  BarChart3,
  Stethoscope,
  Phone 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/lib/auth";

const menuItems = {
  doctor: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Calendar, label: "Appointments", path: "/appointments" },
    { icon: Users, label: "Patients", path: "/patients" },
    { icon: FileText, label: "Medical Records", path: "/medical-records" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
  ],
  patient: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Calendar, label: "My Appointments", path: "/appointments" },
    { icon: FileText, label: "Medical History", path: "/medical-history" },
    { icon: CreditCard, label: "Billing", path: "/billing" },
    { icon: Phone, label: "Contact Doctor", path: "/contact-doctor" },
  ],
  frontdesk: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Calendar, label: "Appointments", path: "/appointments" },
    { icon: UserPlus, label: "Patient Registration", path: "/patient-registration" },
    { icon: CreditCard, label: "Billing & Payments", path: "/billing" },
    { icon: MessageSquare, label: "Communications", path: "/communications" },
  ],
};

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuthContext();

  if (!user) return null;

  const items = menuItems[user.role as keyof typeof menuItems] || [];

  return (
    <div className="w-64 bg-white border-r border-border h-screen sticky top-16 overflow-y-auto">
      <div className="p-4">
        <nav className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className={cn(
                  "w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                data-testid={`nav-${item.path.replace("/", "")}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
