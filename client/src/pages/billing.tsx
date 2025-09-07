import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, DollarSign, FileText, Calendar, User } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { BillingWithDetails } from "@shared/schema";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-800",
};

export default function Billing() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { user } = useAuthContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch billing based on user role
  const queryParams = user?.role === 'patient' 
    ? { patientId: user.patientDetails?.id }
    : {};

  const { data: billing = [], isLoading } = useQuery({
    queryKey: ['/api/billing', queryParams],
  }) as { data: BillingWithDetails[], isLoading: boolean };

  const updateBillingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<BillingWithDetails> }) => {
      const response = await apiRequest("PUT", `/api/billing/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/billing'] });
      toast({
        title: "Success",
        description: "Billing record updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update billing record",
        variant: "destructive",
      });
    },
  });

  // Filter billing records
  const filteredBilling = billing.filter(bill => {
    const matchesSearch = !searchTerm || 
      bill.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.patientName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || bill.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handlePayment = (id: string) => {
    updateBillingMutation.mutate({
      id,
      data: {
        status: "paid",
        paidDate: new Date().toISOString().split('T')[0],
        paymentMethod: "credit_card"
      }
    });
  };

  const handleStatusChange = (id: string, status: string) => {
    updateBillingMutation.mutate({ id, data: { status } });
  };

  const totalAmount = filteredBilling.reduce((sum, bill) => sum + parseFloat(bill.amount || "0"), 0);
  const pendingAmount = filteredBilling
    .filter(bill => bill.status === 'pending')
    .reduce((sum, bill) => sum + parseFloat(bill.amount || "0"), 0);
  const paidAmount = filteredBilling
    .filter(bill => bill.status === 'paid')
    .reduce((sum, bill) => sum + parseFloat(bill.amount || "0"), 0);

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
                <h1 className="text-3xl font-bold text-foreground" data-testid="text-billing-title">
                  {user.role === 'patient' ? 'My Bills' : 'Billing & Payments'}
                </h1>
                <p className="text-muted-foreground">
                  {user.role === 'patient' 
                    ? 'View and pay your medical bills' 
                    : 'Manage patient billing and payments'}
                </p>
              </div>
              {user.role !== 'patient' && (
                <Button
                  onClick={() => {
                    toast({
                      title: "Create Bill",
                      description: "New billing form would open here",
                    });
                  }}
                  data-testid="button-new-bill"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Create Bill
                </Button>
              )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="text-2xl font-bold" data-testid="text-total-amount">
                        ${totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-amount">
                        ${pendingAmount.toFixed(2)}
                      </p>
                    </div>
                    <CreditCard className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Paid</p>
                      <p className="text-2xl font-bold text-green-600" data-testid="text-paid-amount">
                        ${paidAmount.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-4">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Search bills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-bills"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">Loading billing records...</div>
              </div>
            ) : filteredBilling.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchTerm || statusFilter !== "all" ? 'No bills found' : 'No billing records'}
                  </h3>
                  <p className="text-muted-foreground">
                    {searchTerm || statusFilter !== "all" 
                      ? 'Try adjusting your search or filter criteria'
                      : user.role === 'patient' 
                        ? "You don't have any bills at the moment"
                        : 'No billing records have been created yet'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {user.role === 'patient' ? 'Your Bills' : 'Billing Records'}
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
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-description">
                            Description
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-amount">
                            Amount
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground" data-testid="header-due-date">
                            Due Date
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
                        {filteredBilling.map((bill) => {
                          const statusColor = statusColors[bill.status as keyof typeof statusColors] || statusColors.pending;
                          
                          return (
                            <tr key={bill.id} className="hover:bg-muted/50" data-testid={`row-bill-${bill.id}`}>
                              {user.role !== 'patient' && (
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-2">
                                    <User className="w-4 h-4 text-muted-foreground" />
                                    <span data-testid={`text-patient-${bill.id}`}>
                                      {bill.patientName || 'Unknown Patient'}
                                    </span>
                                  </div>
                                </td>
                              )}
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  <FileText className="w-4 h-4 text-muted-foreground" />
                                  <span data-testid={`text-description-${bill.id}`}>
                                    {bill.description}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium" data-testid={`text-amount-${bill.id}`}>
                                  ${parseFloat(bill.amount || "0").toFixed(2)}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="w-4 h-4 text-muted-foreground" />
                                  <span data-testid={`text-due-date-${bill.id}`}>
                                    {bill.dueDate || 'Not set'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge 
                                  className={statusColor}
                                  data-testid={`badge-status-${bill.id}`}
                                >
                                  {bill.status}
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-2">
                                  {bill.status === 'pending' && user.role === 'patient' && (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      onClick={() => handlePayment(bill.id!)}
                                      disabled={updateBillingMutation.isPending}
                                      data-testid={`button-pay-${bill.id}`}
                                    >
                                      Pay Now
                                    </Button>
                                  )}
                                  {user.role !== 'patient' && (
                                    <>
                                      {bill.status === 'pending' && (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleStatusChange(bill.id!, 'paid')}
                                          disabled={updateBillingMutation.isPending}
                                          data-testid={`button-mark-paid-${bill.id}`}
                                        >
                                          Mark Paid
                                        </Button>
                                      )}
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          toast({
                                            title: "Print Bill",
                                            description: `Printing bill ${bill.id}`,
                                          });
                                        }}
                                        data-testid={`button-print-${bill.id}`}
                                      >
                                        Print
                                      </Button>
                                    </>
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
    </div>
  );
}
