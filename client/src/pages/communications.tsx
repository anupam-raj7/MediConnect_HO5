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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Plus, Send, Mail, Users, Clock, Search, Eye, EyeOff } from "lucide-react";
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
  toUserId: z.string().min(1, "Recipient is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
});

type CreateMessageForm = z.infer<typeof createMessageSchema>;

export default function CommunicationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const form = useForm<CreateMessageForm>({
    resolver: zodResolver(createMessageSchema),
    defaultValues: {
      toUserId: "",
      subject: "",
      message: "",
    },
  });

  // Fetch all communications
  const { data: communications = [], isLoading: communicationsLoading } = useQuery<any[]>({
    queryKey: ["/api/communications"],
  });

  // Fetch all users for messaging
  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/users"],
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

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("PATCH", `/api/communications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
    },
  });

  // Filter communications based on active tab and search
  const filteredCommunications = communications.filter((comm: any) => {
    const matchesSearch = searchTerm === "" || 
      comm.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.fromUserName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comm.toUserName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUser = selectedUser === "" || selectedUser === "all" || 
      comm.fromUserId === selectedUser || 
      comm.toUserId === selectedUser;

    let matchesTab = true;
    if (activeTab === "unread") {
      matchesTab = !comm.isRead && comm.toUserId === user?.id;
    } else if (activeTab === "sent") {
      matchesTab = comm.fromUserId === user?.id;
    } else if (activeTab === "received") {
      matchesTab = comm.toUserId === user?.id;
    }
    
    return matchesSearch && matchesUser && matchesTab;
  });

  const onSubmit = (data: CreateMessageForm) => {
    sendMessageMutation.mutate(data);
  };

  const handleMarkAsRead = (id: string) => {
    markAsReadMutation.mutate(id);
  };

  // Filter users by role for easier selection
  const patientUsers = users.filter((u: any) => u.role === "patient");
  const doctorUsers = users.filter((u: any) => u.role === "doctor");

  // Communication statistics
  const totalMessages = communications.length;
  const unreadMessages = communications.filter((c: any) => !c.isRead && c.toUserId === user?.id).length;
  const sentMessages = communications.filter((c: any) => c.fromUserId === user?.id).length;
  const receivedMessages = communications.filter((c: any) => c.toUserId === user?.id).length;

  if (communicationsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading communications...</p>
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
          <h1 className="text-3xl font-bold">Communications</h1>
          <p className="text-muted-foreground">
            Manage messages between patients and healthcare providers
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
              <DialogTitle>Send Message</DialogTitle>
              <DialogDescription>
                Send a message to a patient or healthcare provider
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="toUserId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipient</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-recipient">
                            <SelectValue placeholder="Select a recipient" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <div className="font-semibold px-2 py-1 text-sm text-muted-foreground">Doctors</div>
                          {doctorUsers.map((doctor: any) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              Dr. {doctor.firstName} {doctor.lastName}
                            </SelectItem>
                          ))}
                          <div className="font-semibold px-2 py-1 text-sm text-muted-foreground mt-2">Patients</div>
                          {patientUsers.map((patient: any) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.firstName} {patient.lastName}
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

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageCircle className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Messages</p>
                <p className="text-2xl font-bold" data-testid="stat-total-messages">{totalMessages}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Mail className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Unread</p>
                <p className="text-2xl font-bold" data-testid="stat-unread-messages">{unreadMessages}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Send className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Sent</p>
                <p className="text-2xl font-bold" data-testid="stat-sent-messages">{sentMessages}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Received</p>
                <p className="text-2xl font-bold" data-testid="stat-received-messages">{receivedMessages}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages by subject, content, or participant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-messages"
            />
          </div>
        </div>
        <Select value={selectedUser} onValueChange={setSelectedUser}>
          <SelectTrigger className="w-64" data-testid="select-filter-user">
            <SelectValue placeholder="Filter by user" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            <div className="font-semibold px-2 py-1 text-sm text-muted-foreground">Doctors</div>
            {doctorUsers.map((doctor: any) => (
              <SelectItem key={doctor.id} value={doctor.id}>
                Dr. {doctor.firstName} {doctor.lastName}
              </SelectItem>
            ))}
            <div className="font-semibold px-2 py-1 text-sm text-muted-foreground mt-2">Patients</div>
            {patientUsers.map((patient: any) => (
              <SelectItem key={patient.id} value={patient.id}>
                {patient.firstName} {patient.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabs for different message views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">All Messages</TabsTrigger>
          <TabsTrigger value="unread" data-testid="tab-unread">
            Unread ({unreadMessages})
          </TabsTrigger>
          <TabsTrigger value="sent" data-testid="tab-sent">Sent</TabsTrigger>
          <TabsTrigger value="received" data-testid="tab-received">Received</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {/* Communications List */}
          <div className="grid gap-4">
            {filteredCommunications.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      {searchTerm || selectedUser ? "No messages match your filters" : "No messages found"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filteredCommunications
                .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((communication: any) => {
                  const isFromCurrentUser = communication.fromUserId === user?.id;
                  const isUnread = !communication.isRead && communication.toUserId === user?.id;
                  
                  return (
                    <Card 
                      key={communication.id} 
                      className={isUnread ? "border-blue-200 bg-blue-50/50 dark:bg-blue-950/20" : ""}
                      data-testid={`card-message-${communication.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <MessageCircle className="h-4 w-4 text-muted-foreground" />
                            <CardTitle className="text-lg" data-testid={`text-subject-${communication.id}`}>
                              {communication.subject}
                            </CardTitle>
                            <Badge 
                              variant={isFromCurrentUser ? "secondary" : "default"}
                              data-testid={`badge-direction-${communication.id}`}
                            >
                              {isFromCurrentUser ? "Sent" : "Received"}
                            </Badge>
                            {isUnread && (
                              <Badge variant="destructive">Unread</Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            {isUnread && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkAsRead(communication.id)}
                                data-testid={`button-mark-read-${communication.id}`}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                Mark Read
                              </Button>
                            )}
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {format(new Date(communication.createdAt), "MMM dd, yyyy HH:mm")}
                              </span>
                            </div>
                          </div>
                        </div>
                        <CardDescription>
                          <div className="flex items-center space-x-4">
                            <span data-testid={`text-from-${communication.id}`}>
                              From: {communication.fromUserName || "Unknown"}
                            </span>
                            <span data-testid={`text-to-${communication.id}`}>
                              To: {communication.toUserName || "Unknown"}
                            </span>
                          </div>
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
        </TabsContent>
      </Tabs>
        </div>
      </div>
    </div>
  );
}