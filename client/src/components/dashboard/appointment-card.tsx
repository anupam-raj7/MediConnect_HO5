import { Clock, User, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AppointmentWithDetails } from "@shared/schema";

interface AppointmentCardProps {
  appointment: AppointmentWithDetails;
  showPatient?: boolean;
  showDoctor?: boolean;
  onStatusChange?: (id: string, status: string) => void;
  onCancel?: (id: string) => void;
}

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800",
  "checked-in": "bg-green-100 text-green-800",
  "in-progress": "bg-yellow-100 text-yellow-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
  "no-show": "bg-red-100 text-red-800",
};

export default function AppointmentCard({ 
  appointment, 
  showPatient = true, 
  showDoctor = false,
  onStatusChange,
  onCancel 
}: AppointmentCardProps) {
  const statusColor = statusColors[appointment.status as keyof typeof statusColors] || statusColors.scheduled;

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`card-appointment-${appointment.id}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              {showPatient && (
                <p className="font-medium" data-testid={`text-patient-name-${appointment.id}`}>
                  {appointment.patientName}
                </p>
              )}
              {showDoctor && (
                <p className="font-medium" data-testid={`text-doctor-name-${appointment.id}`}>
                  {appointment.doctorName}
                </p>
              )}
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span data-testid={`text-appointment-date-${appointment.id}`}>{appointment.appointmentDate}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span data-testid={`text-appointment-time-${appointment.id}`}>{appointment.appointmentTime}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground" data-testid={`text-appointment-type-${appointment.id}`}>
                {appointment.type}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge 
              className={statusColor}
              data-testid={`badge-status-${appointment.id}`}
            >
              {appointment.status}
            </Badge>
            
            {onStatusChange && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onStatusChange(appointment.id!, appointment.status!)}
                data-testid={`button-change-status-${appointment.id}`}
              >
                Update
              </Button>
            )}
            
            {onCancel && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onCancel(appointment.id!)}
                className="text-red-600 hover:text-red-800"
                data-testid={`button-cancel-${appointment.id}`}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
