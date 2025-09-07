import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Appointments from "@/pages/appointments";
import Patients from "@/pages/patients";
import Billing from "@/pages/billing";
import Analytics from "@/pages/analytics";
import MedicalRecords from "@/pages/medical-records";
import MedicalHistory from "@/pages/medical-history";
import ContactDoctor from "@/pages/contact-doctor";
import PatientRegistration from "@/pages/patient-registration";
import Communications from "@/pages/communications";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/appointments" component={Appointments} />
      <Route path="/patients" component={Patients} />
      <Route path="/billing" component={Billing} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/medical-records" component={MedicalRecords} />
      <Route path="/medical-history" component={MedicalHistory} />
      <Route path="/contact-doctor" component={ContactDoctor} />
      <Route path="/patient-registration" component={PatientRegistration} />
      <Route path="/communications" component={Communications} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
