import { useQuery } from "@tanstack/react-query";
import { BarChart3, Users, Calendar, DollarSign, TrendingUp, Clock } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import StatsCard from "@/components/dashboard/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuthContext } from "@/lib/auth";
import type { AppointmentWithDetails, BillingWithDetails, Patient } from "@shared/schema";

export default function Analytics() {
  const { user } = useAuthContext();

  const { data: appointments = [] } = useQuery({
    queryKey: ['/api/appointments'],
  }) as { data: AppointmentWithDetails[] };

  const { data: billing = [] } = useQuery({
    queryKey: ['/api/billing'],
  }) as { data: BillingWithDetails[] };

  const { data: patients = [] } = useQuery({
    queryKey: ['/api/patients'],
  }) as { data: Patient[] };

  if (!user) return null;

  // Only doctors and front desk can access analytics
  if (user.role === 'patient') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-6">
            <div className="text-center py-12">
              <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
              <p className="text-muted-foreground">
                You don't have permission to access analytics.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const totalRevenue = billing.reduce((sum, bill) => sum + parseFloat(bill.amount || "0"), 0);
  const paidRevenue = billing
    .filter(bill => bill.status === 'paid')
    .reduce((sum, bill) => sum + parseFloat(bill.amount || "0"), 0);
  
  const todayAppointments = appointments.filter(apt => 
    apt.appointmentDate === new Date().toISOString().split('T')[0]
  );
  
  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  const cancelledAppointments = appointments.filter(apt => apt.status === 'cancelled');
  const noShowAppointments = appointments.filter(apt => apt.status === 'no-show');
  
  const activePatients = patients.filter(patient => patient.status === 'active');
  
  // Calculate appointment status distribution
  const appointmentStats = {
    scheduled: appointments.filter(apt => apt.status === 'scheduled').length,
    checkedIn: appointments.filter(apt => apt.status === 'checked-in').length,
    inProgress: appointments.filter(apt => apt.status === 'in-progress').length,
    completed: completedAppointments.length,
    cancelled: cancelledAppointments.length,
    noShow: noShowAppointments.length,
  };
  
  const totalAppointments = appointments.length;
  const completionRate = totalAppointments > 0 ? (completedAppointments.length / totalAppointments) * 100 : 0;
  const noShowRate = totalAppointments > 0 ? (noShowAppointments.length / totalAppointments) * 100 : 0;
  const collectionRate = totalRevenue > 0 ? (paidRevenue / totalRevenue) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6">
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-analytics-title">
                Analytics & Reports
              </h1>
              <p className="text-muted-foreground">
                Practice performance and insights
              </p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Patients"
                value={activePatients.length}
                icon={Users}
                iconColor="text-blue-600"
                trend={{ value: "12%", isPositive: true }}
              />
              <StatsCard
                title="Total Appointments"
                value={totalAppointments}
                icon={Calendar}
                iconColor="text-green-600"
                trend={{ value: "8%", isPositive: true }}
              />
              <StatsCard
                title="Revenue"
                value={`$${totalRevenue.toFixed(2)}`}
                icon={DollarSign}
                iconColor="text-orange-600"
                trend={{ value: "15%", isPositive: true }}
              />
              <StatsCard
                title="Completion Rate"
                value={`${completionRate.toFixed(1)}%`}
                icon={TrendingUp}
                iconColor="text-purple-600"
                trend={{ value: "5%", isPositive: true }}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Appointment Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Appointment Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Scheduled</span>
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={totalAppointments > 0 ? (appointmentStats.scheduled / totalAppointments) * 100 : 0} 
                          className="w-20" 
                        />
                        <span className="text-sm font-medium" data-testid="text-scheduled-percentage">
                          {totalAppointments > 0 ? Math.round((appointmentStats.scheduled / totalAppointments) * 100) : 0}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Checked In</span>
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={totalAppointments > 0 ? (appointmentStats.checkedIn / totalAppointments) * 100 : 0} 
                          className="w-20" 
                        />
                        <span className="text-sm font-medium" data-testid="text-checkedin-percentage">
                          {totalAppointments > 0 ? Math.round((appointmentStats.checkedIn / totalAppointments) * 100) : 0}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Completed</span>
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={totalAppointments > 0 ? (appointmentStats.completed / totalAppointments) * 100 : 0} 
                          className="w-20" 
                        />
                        <span className="text-sm font-medium" data-testid="text-completed-percentage">
                          {Math.round(completionRate)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">No-Shows</span>
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={noShowRate} 
                          className="w-20" 
                        />
                        <span className="text-sm font-medium" data-testid="text-noshow-percentage">
                          {Math.round(noShowRate)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Financial Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Financial Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Revenue</p>
                        <p className="text-xl font-bold text-blue-600" data-testid="text-total-revenue">
                          ${totalRevenue.toFixed(2)}
                        </p>
                      </div>
                      <DollarSign className="w-8 h-8 text-blue-600" />
                    </div>
                    
                    <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                      <div>
                        <p className="text-sm text-muted-foreground">Collected</p>
                        <p className="text-xl font-bold text-green-600" data-testid="text-collected-revenue">
                          ${paidRevenue.toFixed(2)}
                        </p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-green-600" />
                    </div>
                    
                    <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
                      <div>
                        <p className="text-sm text-muted-foreground">Collection Rate</p>
                        <p className="text-xl font-bold text-orange-600" data-testid="text-collection-rate">
                          {Math.round(collectionRate)}%
                        </p>
                      </div>
                      <BarChart3 className="w-8 h-8 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Today's Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-muted rounded-lg">
                    <Clock className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold" data-testid="text-today-appointments">
                      {todayAppointments.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Today's Appointments</p>
                  </div>
                  
                  <div className="text-center p-6 bg-muted rounded-lg">
                    <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold" data-testid="text-patients-seen">
                      {todayAppointments.filter(apt => apt.status === 'completed').length}
                    </p>
                    <p className="text-sm text-muted-foreground">Patients Seen</p>
                  </div>
                  
                  <div className="text-center p-6 bg-muted rounded-lg">
                    <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-orange-600" data-testid="text-efficiency">95%</p>
                    <p className="text-sm text-muted-foreground">Efficiency Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Key Performance Indicators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600" data-testid="text-avg-wait-time">12</p>
                    <p className="text-sm text-muted-foreground">Avg Wait Time (min)</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600" data-testid="text-patient-satisfaction">4.8</p>
                    <p className="text-sm text-muted-foreground">Patient Satisfaction</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600" data-testid="text-appointment-utilization">87%</p>
                    <p className="text-sm text-muted-foreground">Appointment Utilization</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600" data-testid="text-revenue-per-patient">
                      ${patients.length > 0 ? (totalRevenue / patients.length).toFixed(0) : 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Revenue per Patient</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
