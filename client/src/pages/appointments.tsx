import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Calendar, Clock, User } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import AppointmentForm from "@/components/forms/appointment-form";
import type { AppointmentWithDetails } from "@shared/schema";

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800",
  "checked-in": "bg-green-100 text-green-800",
  "in-progress": "bg-yellow-100 text-yellow-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
  "no-show": "bg-red-100 text-red-800",
};

export default function Appointments() {
  const [showForm, setShowForm] = useState(false);
  const { user } = useAuthContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch appointments based on user role
  const queryParams = user?.role === 'patient' 
    ? { patientId: user.patientDetails?.id }
    : user?.role === 'doctor' 
    ? { doctorId: user.doctorDetails?.id }
    : {};

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['/api/appointments', queryParams],
  }) as { data: AppointmentWithDetails[], isLoading: boolean };

  const updateAppointmentMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/appointments/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      toast({
        title: "Success",
        description: "Appointment status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update appointment",
        variant: "destructive",
      });
    },
  });

  const cancelAppointmentMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/appointments/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      toast({
        title: "Success",
        description: "Appointment cancelled successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cancel appointment",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (id: string, currentStatus: string) => {
    const statuses = ["scheduled", "checked-in", "in-progress", "completed"];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[currentIndex + 1] || statuses[0];
    
    updateAppointmentMutation.mutate({ id, status: nextStatus });
  };

  const handleCancel = (id: string) => {
    if (confirm("Are you sure you want to cancel this appointment?")) {
      cancelAppointmentMutation.mutate(id);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6">
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground" data-testid="text-appointments-title">
                  {user.role === 'patient' ? 'My Appointments' : 'Appointments'}
                </h1>
                <p className="text-muted-foreground">
                  {user.role === 'patient' 
                    ? 'View and manage your appointments' 
                    : 'Manage patient appointments'}
                </p>
              </div>
              <Button
                onClick={() => setShowForm(true)}
                data-testid="button-new-appointment"
              >
                <CalendarPlus className="w-4 h-4 mr-2" />
                {user.role === 'patient' ? 'Book Appointment' : 'Schedule New'}
              </Button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">Loading appointments...</div>
              </div>
            ) : appointments.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No appointments found</h3>
                  <p className="text-muted-foreground mb-4">
                    {user.role === 'patient' 
                      ? "You don't have any appointments scheduled yet."
                      : "No appointments have been scheduled yet."}
                  </p>
                  <Button onClick={() => setShowForm(true)}>
                    {user.role === 'patient' ? 'Book Your First Appointment' : 'Schedule First Appointment'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {user.role === 'patient' ? 'Your Appointments' : 'All Appointments'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-border">
                        <tr>
                          {user.role !== 'patient' && (
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-patient">
                              Patient
                            </th>
                          )}
                          {user.role === 'patient' && (
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-doctor">
                              Doctor
                            </th>
                          )}
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-date">
                            Date
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-time">
                            Time
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-type">
                            Type
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-status">
                            Status
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-actions">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {appointments.map((appointment) => {
                          const statusColor = statusColors[appointment.status as keyof typeof statusColors] || statusColors.scheduled;
                          
                          return (
                            <tr key={appointment.id} className="hover:bg-muted/50" data-testid={`row-appointment-${appointment.id}`}>
                              {user.role !== 'patient' && (
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-2">
                                    <User className="w-4 h-4 text-muted-foreground" />
                                    <span data-testid={`text-patient-${appointment.id}`}>
                                      {appointment.patientName}
                                    </span>
                                  </div>
                                </td>
                              )}
                              {user.role === 'patient' && (
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-2">
                                    <User className="w-4 h-4 text-muted-foreground" />
                                    <span data-testid={`text-doctor-${appointment.id}`}>
                                      {appointment.doctorName}
                                    </span>
                                  </div>
                                </td>
                              )}
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="w-4 h-4 text-muted-foreground" />
                                  <span data-testid={`text-date-${appointment.id}`}>
                                    {appointment.appointmentDate}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  <Clock className="w-4 h-4 text-muted-foreground" />
                                  <span data-testid={`text-time-${appointment.id}`}>
                                    {appointment.appointmentTime}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4" data-testid={`text-type-${appointment.id}`}>
                                {appointment.type}
                              </td>
                              <td className="py-4 px-4">
                                <Badge 
                                  className={statusColor}
                                  data-testid={`badge-status-${appointment.id}`}
                                >
                                  {appointment.status}
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  {user.role !== 'patient' && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleStatusChange(appointment.id!, appointment.status!)}
                                      disabled={updateAppointmentMutation.isPending}
                                      data-testid={`button-update-status-${appointment.id}`}
                                    >
                                      Update Status
                                    </Button>
                                  )}
                                  {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleCancel(appointment.id!)}
                                      disabled={cancelAppointmentMutation.isPending}
                                      className="text-red-600 hover:text-red-800"
                                      data-testid={`button-cancel-${appointment.id}`}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <AppointmentForm
          open={showForm}
          onOpenChange={setShowForm}
          userRole={user.role}
          userId={user.id}
          patientId={user.patientDetails?.id}
          doctorId={user.doctorDetails?.id}
        />
      )}
    </div>
  );
}
