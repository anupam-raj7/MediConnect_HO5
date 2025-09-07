import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Calendar, 
  Users, 
  FileText, 
  CreditCard, 
  UserPlus, 
  CalendarPlus,
  Phone,
  Printer,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle 
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/dashboard/stats-card";
import AppointmentCard from "@/components/dashboard/appointment-card";
import QuickActions from "@/components/dashboard/quick-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/lib/auth";
import type { AppointmentWithDetails, BillingWithDetails } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuthContext();

  if (!user) {
    setLocation("/");
    return null;
  }

  // Fetch appointments based on user role
  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['/api/appointments', user.role === 'patient' ? { patientId: user.patientDetails?.id } : user.role === 'doctor' ? { doctorId: user.doctorDetails?.id } : {}],
  }) as { data: AppointmentWithDetails[], isLoading: boolean };

  // Fetch billing for patients and front desk
  const { data: billing = [] } = useQuery({
    queryKey: ['/api/billing', user.role === 'patient' ? { patientId: user.patientDetails?.id } : {}],
    enabled: user.role === 'patient' || user.role === 'frontdesk',
  }) as { data: BillingWithDetails[] };

  const todayAppointments = appointments.filter(apt => apt.appointmentDate === new Date().toISOString().split('T')[0]);
  const checkedInCount = todayAppointments.filter(apt => apt.status === 'checked-in').length;
  const waitingCount = todayAppointments.filter(apt => apt.status === 'in-progress').length;
  const noShowCount = todayAppointments.filter(apt => apt.status === 'no-show').length;
  const pendingBills = billing.filter(bill => bill.status === 'pending');

  const renderFrontDeskDashboard = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-dashboard-title">Front Desk Dashboard</h1>
          <p className="text-muted-foreground">Manage appointments and patient check-ins</p>
        </div>
        <Button
          onClick={() => setLocation("/patient-registration")}
          data-testid="button-new-patient"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          New Patient
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Appointments"
          value={todayAppointments.length}
          icon={Calendar}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Checked In"
          value={checkedInCount}
          icon={CheckCircle}
          iconColor="text-green-600"
        />
        <StatsCard
          title="Waiting"
          value={waitingCount}
          icon={Clock}
          iconColor="text-orange-600"
        />
        <StatsCard
          title="No-Shows"
          value={noShowCount}
          icon={XCircle}
          iconColor="text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Today's Appointments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {todayAppointments.slice(0, 3).map(appointment => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                showPatient={true}
              />
            ))}
            {todayAppointments.length === 0 && (
              <p className="text-muted-foreground text-center py-8" data-testid="text-no-appointments">
                No appointments for today
              </p>
            )}
            <Button 
              variant="link" 
              className="w-full"
              onClick={() => setLocation("/appointments")}
              data-testid="button-view-all-appointments"
            >
              View Full Schedule
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waiting Room</CardTitle>
          </CardHeader>
          <CardContent>
            {waitingCount > 0 ? (
              <div className="space-y-4">
                {todayAppointments
                  .filter(apt => apt.status === 'in-progress')
                  .map(appointment => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      showPatient={true}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground" data-testid="text-no-waiting">No patients waiting</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <QuickActions
        actions={[
          {
            icon: UserPlus,
            label: "Register Patient",
            onClick: () => setLocation("/patient-registration"),
            color: "text-primary",
          },
          {
            icon: CalendarPlus,
            label: "Schedule Appointment",
            onClick: () => setLocation("/appointments"),
            color: "text-green-600",
          },
          {
            icon: CreditCard,
            label: "Process Payment",
            onClick: () => setLocation("/billing"),
            color: "text-orange-600",
          },
          {
            icon: Printer,
            label: "Print Documents",
            onClick: () => alert("Print functionality would be implemented here"),
            color: "text-purple-600",
          },
          {
            icon: Phone,
            label: "Call Patient",
            onClick: () => alert("Call functionality would be implemented here"),
            color: "text-blue-600",
          },
        ]}
      />
    </div>
  );

  const renderDoctorDashboard = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-dashboard-title">Doctor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.firstName} {user.lastName}</p>
        </div>
        <Button
          onClick={() => setLocation("/medical-records")}
          data-testid="button-new-record"
        >
          <FileText className="w-4 h-4 mr-2" />
          New Record
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Today's Patients"
          value={todayAppointments.length}
          icon={Users}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Pending Results"
          value={3}
          icon={AlertCircle}
          iconColor="text-orange-600"
        />
        <StatsCard
          title="Total Appointments"
          value={appointments.length}
          icon={Calendar}
          iconColor="text-green-600"
        />
        <StatsCard
          title="Active Patients"
          value={25}
          icon={Users}
          iconColor="text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {todayAppointments.slice(0, 3).map(appointment => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                showPatient={true}
              />
            ))}
            {todayAppointments.length === 0 && (
              <p className="text-muted-foreground text-center py-8" data-testid="text-no-appointments">
                No appointments for today
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Appointment completed</p>
                  <p className="text-sm text-muted-foreground">John Smith - Follow-up consultation</p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Medical record updated</p>
                  <p className="text-sm text-muted-foreground">Sarah Johnson - Treatment plan updated</p>
                  <p className="text-xs text-muted-foreground">4 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderPatientDashboard = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-dashboard-title">Patient Portal</h1>
          <p className="text-muted-foreground">Welcome back, {user.firstName} {user.lastName}</p>
        </div>
        <Button
          onClick={() => setLocation("/appointments")}
          data-testid="button-book-appointment"
        >
          <CalendarPlus className="w-4 h-4 mr-2" />
          Book Appointment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Upcoming Appointments"
          value={appointments.length}
          icon={Calendar}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Medical Records"
          value={5}
          icon={FileText}
          iconColor="text-green-600"
        />
        <StatsCard
          title="Pending Bills"
          value={pendingBills.length}
          icon={CreditCard}
          iconColor="text-orange-600"
        />
        <StatsCard
          title="Messages"
          value={2}
          subtitle="New"
          icon={AlertCircle}
          iconColor="text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {appointments.slice(0, 3).map(appointment => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                showDoctor={true}
              />
            ))}
            {appointments.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4" data-testid="text-no-appointments">No upcoming appointments</p>
                <Button onClick={() => setLocation("/appointments")}>
                  Book Your First Appointment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Lab results available</p>
                  <p className="text-sm text-muted-foreground">Blood work completed - Results ready for review</p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Appointment confirmed</p>
                  <p className="text-sm text-muted-foreground">Follow-up with Dr. Johnson scheduled</p>
                  <p className="text-xs text-muted-foreground">Yesterday</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <QuickActions
        actions={[
          {
            icon: CalendarPlus,
            label: "Book Appointment",
            onClick: () => setLocation("/appointments"),
            color: "text-primary",
          },
          {
            icon: FileText,
            label: "View Records",
            onClick: () => setLocation("/medical-history"),
            color: "text-green-600",
          },
          {
            icon: CreditCard,
            label: "Pay Bills",
            onClick: () => setLocation("/billing"),
            color: "text-orange-600",
          },
          {
            icon: Phone,
            label: "Contact Doctor",
            onClick: () => setLocation("/contact-doctor"),
            color: "text-blue-600",
          },
        ]}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6">
          {appointmentsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-muted-foreground">Loading dashboard...</div>
            </div>
          ) : (
            <>
              {user.role === 'frontdesk' && renderFrontDeskDashboard()}
              {user.role === 'doctor' && renderDoctorDashboard()}
              {user.role === 'patient' && renderPatientDashboard()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
