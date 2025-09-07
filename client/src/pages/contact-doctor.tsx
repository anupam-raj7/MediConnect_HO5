import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MessageCircle, Plus, Send, User, Clock, Search } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertCommunicationSchema } from "@shared/schema";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

const createMessageSchema = insertCommunicationSchema.extend({
  toUserId: z.string().min(1, "Doctor is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
});

type CreateMessageForm = z.infer<typeof createMessageSchema>;

export default function ContactDoctorPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);

  const form = useForm<CreateMessageForm>({
    resolver: zodResolver(createMessageSchema),
    defaultValues: {
      toUserId: "",
      subject: "",
      message: "",
    },
  });

  // Fetch communications for the current patient
  const { data: communications = [], isLoading: communicationsLoading } = useQuery<any[]>({
    queryKey: ["/api/communications"],
  });

  // Fetch doctors for the dropdown
  const { data: doctors = [] } = useQuery<any[]>({
    queryKey: ["/api/doctors"],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (data: CreateMessageForm) =>
      apiRequest("POST", "/api/communications", {
        ...data,
        fromUserId: user?.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Success",
        description: "Message sent successfully",
      });
      setIsMessageDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  // Filter communications
  const patientCommunications = communications.filter((comm: any) => {
    const isPatientComm = comm.fromUserId === user?.id || comm.toUserId === user?.id;
    const matchesSearch = searchTerm === "" || 
      comm.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDoctor = selectedDoctor === "" || selectedDoctor === "all" || 
      comm.fromUserId === selectedDoctor || 
      comm.toUserId === selectedDoctor;
    
    return isPatientComm && matchesSearch && matchesDoctor;
  });

  const onSubmit = (data: CreateMessageForm) => {
    sendMessageMutation.mutate(data);
  };

  if (communicationsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading messages...</p>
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
          <h1 className="text-3xl font-bold">Contact Doctor</h1>
          <p className="text-muted-foreground">
            Send messages to your healthcare providers
          </p>
        </div>
        <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-message">
              <Plus className="h-4 w-4 mr-2" />
              New Message
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Send Message to Doctor</DialogTitle>
              <DialogDescription>
                Compose a message to one of your healthcare providers
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="toUserId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doctor</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-doctor">
                            <SelectValue placeholder="Select a doctor" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {doctors.map((doctor: any) => (
                            <SelectItem key={doctor.userId} value={doctor.userId}>
                              Dr. {doctor.firstName} {doctor.lastName} - {doctor.speciality}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter message subject" 
                          data-testid="input-subject"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Type your message here..." 
                          className="min-h-32"
                          data-testid="textarea-message"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsMessageDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={sendMessageMutation.isPending}
                    data-testid="button-send-message"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages by subject, content, or doctor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-messages"
            />
          </div>
        </div>
        <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
          <SelectTrigger className="w-64" data-testid="select-filter-doctor">
            <SelectValue placeholder="Filter by doctor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Doctors</SelectItem>
            {doctors.map((doctor: any) => (
              <SelectItem key={doctor.userId} value={doctor.userId}>
                Dr. {doctor.firstName} {doctor.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Communications List */}
      <div className="grid gap-4">
        {patientCommunications.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center">
                <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  {searchTerm || selectedDoctor ? "No messages match your filters" : "No messages found"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start a conversation with your doctor using the "New Message" button
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          patientCommunications
            .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((communication: any) => {
              const isFromPatient = communication.fromUserId === user?.id;
              return (
                <Card key={communication.id} data-testid={`card-message-${communication.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <MessageCircle className="h-4 w-4 text-muted-foreground" />
                        <CardTitle className="text-lg" data-testid={`text-subject-${communication.id}`}>
                          {communication.subject}
                        </CardTitle>
                        <Badge 
                          variant={isFromPatient ? "secondary" : "default"}
                          data-testid={`badge-direction-${communication.id}`}
                        >
                          {isFromPatient ? "Sent" : "Received"}
                        </Badge>
                        {!communication.isRead && !isFromPatient && (
                          <Badge variant="destructive">New</Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(communication.createdAt), "MMM dd, yyyy HH:mm")}
                        </span>
                      </div>
                    </div>
                    <CardDescription className="flex items-center space-x-2">
                      <User className="h-3 w-3" />
                      <span data-testid={`text-participant-${communication.id}`}>
                        {isFromPatient 
                          ? `To: Dr. ${communication.toUserName || "Doctor"}` 
                          : `From: Dr. ${communication.fromUserName || "Doctor"}`
                        }
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <p className="text-sm whitespace-pre-wrap" data-testid={`text-message-${communication.id}`}>
                        {communication.message}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })
        )}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>
            Common reasons to contact your healthcare provider
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              "Prescription Refill Request",
              "Test Results Inquiry",
              "Appointment Scheduling",
              "Symptom Report",
              "Insurance Question",
              "Billing Inquiry",
              "Follow-up Question",
              "General Health Question"
            ].map((subject) => (
              <Button
                key={subject}
                variant="outline"
                size="sm"
                className="text-left justify-start"
                onClick={() => {
                  form.setValue("subject", subject);
                  setIsMessageDialogOpen(true);
                }}
                data-testid={`button-quick-${subject.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {subject}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
        </div>
      </div>
    </div>
  );
}