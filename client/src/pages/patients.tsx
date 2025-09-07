import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus, User, Phone, Mail, Calendar } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import PatientRegistrationForm from "@/components/forms/patient-registration-form";
import type { Patient, User as UserType } from "@shared/schema";

interface PatientWithUser extends Patient {
  user?: UserType;
}

export default function Patients() {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuthContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['/api/patients'],
  }) as { data: Patient[], isLoading: boolean };

  const updatePatientMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Patient> }) => {
      const response = await apiRequest("PUT", `/api/patients/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/patients'] });
      toast({
        title: "Success",
        description: "Patient information updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update patient",
        variant: "destructive",
      });
    },
  });

  // Filter patients based on search term
  const filteredPatients = patients.filter(patient => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      patient.userId?.toLowerCase().includes(searchLower) ||
      patient.insuranceProvider?.toLowerCase().includes(searchLower) ||
      patient.status?.toLowerCase().includes(searchLower)
    );
  });

  const handleStatusChange = (id: string, newStatus: string) => {
    updatePatientMutation.mutate({ id, data: { status: newStatus } });
  };

  if (!user) return null;

  // Only doctors and front desk can access patient management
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
                You don't have permission to access patient management.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6">
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground" data-testid="text-patients-title">
                  Patients
                </h1>
                <p className="text-muted-foreground">
                  Manage patient information and records
                </p>
              </div>
              <Button
                onClick={() => setShowForm(true)}
                data-testid="button-new-patient"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add New Patient
              </Button>
            </div>

            {/* Search Bar */}
            <div className="flex items-center space-x-4">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Search patients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-patients"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">Loading patients...</div>
              </div>
            ) : filteredPatients.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchTerm ? 'No patients found' : 'No patients registered'}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm 
                      ? 'Try adjusting your search criteria'
                      : 'Start by registering your first patient'}
                  </p>
                  {!searchTerm && (
                    <Button onClick={() => setShowForm(true)}>
                      Register First Patient
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Patient Directory</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-border">
                        <tr>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-name">
                            Patient
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-dob">
                            Date of Birth
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-gender">
                            Gender
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-insurance">
                            Insurance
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
                        {filteredPatients.map((patient) => (
                          <tr key={patient.id} className="hover:bg-muted/50" data-testid={`row-patient-${patient.id}`}>
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                  <User className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium" data-testid={`text-patient-id-${patient.id}`}>
                                    Patient #{patient.id?.slice(-8)}
                                  </p>
                                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                    {patient.userId && (
                                      <div className="flex items-center space-x-1">
                                        <Mail className="w-3 h-3" />
                                        <span>Contact available</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <span data-testid={`text-dob-${patient.id}`}>
                                  {patient.dateOfBirth || 'Not provided'}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4" data-testid={`text-gender-${patient.id}`}>
                              {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'Not specified'}
                            </td>
                            <td className="py-4 px-4" data-testid={`text-insurance-${patient.id}`}>
                              {patient.insuranceProvider || 'Not provided'}
                            </td>
                            <td className="py-4 px-4">
                              <Badge 
                                className={
                                  patient.status === 'active' 
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                }
                                data-testid={`badge-status-${patient.id}`}
                              >
                                {patient.status || 'active'}
                              </Badge>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    toast({
                                      title: "Patient Details",
                                      description: `Viewing details for patient ${patient.id}`,
                                    });
                                  }}
                                  data-testid={`button-view-${patient.id}`}
                                >
                                  View
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const newStatus = patient.status === 'active' ? 'inactive' : 'active';
                                    handleStatusChange(patient.id!, newStatus);
                                  }}
                                  disabled={updatePatientMutation.isPending}
                                  data-testid={`button-toggle-status-${patient.id}`}
                                >
                                  {patient.status === 'active' ? 'Deactivate' : 'Activate'}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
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
        <PatientRegistrationForm
          open={showForm}
          onOpenChange={setShowForm}
        />
      )}
    </div>
  );
}
