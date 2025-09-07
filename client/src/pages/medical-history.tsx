import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Calendar, Search, FileText, User, Stethoscope } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth";

export default function MedicalHistoryPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch medical records for the current patient
  const { data: medicalRecords = [], isLoading: recordsLoading } = useQuery<any[]>({
    queryKey: ["/api/medical-records"],
  });

  // Filter records by search term and current patient
  const patientRecords = medicalRecords.filter((record: any) => {
    const isPatientRecord = record.patientId === user?.patientDetails?.id;
    const matchesSearch = searchTerm === "" || 
      record.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.treatment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.medications?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return isPatientRecord && matchesSearch;
  });

  if (recordsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading medical history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Medical History</h1>
          <p className="text-muted-foreground">
            View your complete medical records and treatment history
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by diagnosis, treatment, medications, or doctor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-history"
            />
          </div>
        </div>
      </div>

      {/* Medical Records */}
      <div className="grid gap-4">
        {patientRecords.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center">
                <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  {searchTerm ? "No records match your search" : "No medical records found"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          patientRecords
            .sort((a: any, b: any) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())
            .map((record: any) => (
            <Card key={record.id} data-testid={`card-history-${record.id}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Stethoscope className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-lg" data-testid={`text-visit-${record.id}`}>
                      Medical Visit
                    </CardTitle>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(record.visitDate), "MMM dd, yyyy")}
                    </span>
                  </div>
                </div>
                {record.doctorName && (
                  <CardDescription className="flex items-center space-x-2">
                    <User className="h-3 w-3" />
                    <span data-testid={`text-doctor-${record.id}`}>
                      Dr. {record.doctorName}
                    </span>
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-red-600">Diagnosis</Label>
                    <p className="text-sm mt-1 p-2 bg-red-50 dark:bg-red-950/20 rounded" data-testid={`text-diagnosis-${record.id}`}>
                      {record.diagnosis}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-blue-600">Treatment</Label>
                    <p className="text-sm mt-1 p-2 bg-blue-50 dark:bg-blue-950/20 rounded" data-testid={`text-treatment-${record.id}`}>
                      {record.treatment}
                    </p>
                  </div>
                </div>
                
                {record.medications && (
                  <div>
                    <Label className="text-sm font-medium text-green-600">Medications</Label>
                    <p className="text-sm mt-1 p-2 bg-green-50 dark:bg-green-950/20 rounded whitespace-pre-wrap" data-testid={`text-medications-${record.id}`}>
                      {record.medications}
                    </p>
                  </div>
                )}
                
                {record.notes && (
                  <div>
                    <Label className="text-sm font-medium text-purple-600">Doctor's Notes</Label>
                    <p className="text-sm mt-1 p-2 bg-purple-50 dark:bg-purple-950/20 rounded whitespace-pre-wrap" data-testid={`text-notes-${record.id}`}>
                      {record.notes}
                    </p>
                  </div>
                )}
                
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="text-xs text-muted-foreground">
                    Record created: {format(new Date(record.createdAt), "MMM dd, yyyy HH:mm")}
                  </span>
                  <Badge variant="secondary" data-testid={`badge-record-${record.id}`}>
                    Medical Record
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary Statistics */}
      {patientRecords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Medical History Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600" data-testid="stat-total-visits">
                  {patientRecords.length}
                </div>
                <div className="text-sm text-muted-foreground">Total Visits</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600" data-testid="stat-unique-doctors">
                  {new Set(patientRecords.map((r: any) => r.doctorId).filter(Boolean)).size}
                </div>
                <div className="text-sm text-muted-foreground">Doctors Seen</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600" data-testid="stat-latest-visit">
                  {patientRecords.length > 0 
                    ? format(new Date(Math.max(...patientRecords.map((r: any) => new Date(r.visitDate).getTime()))), "MMM yyyy")
                    : "N/A"
                  }
                </div>
                <div className="text-sm text-muted-foreground">Latest Visit</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600" data-testid="stat-with-medications">
                  {patientRecords.filter((r: any) => r.medications).length}
                </div>
                <div className="text-sm text-muted-foreground">With Medications</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
        </div>
      </div>
    </div>
  );
}