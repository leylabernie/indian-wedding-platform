import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Calendar, CheckCircle, Circle, Clock, DollarSign, Users, 
  MapPin, Plus, Edit, Trash2, Filter, Search, Target, UserPlus,
  Mail, Phone, Heart, AlertTriangle, TrendingUp, CheckSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import backend from '~backend/client';

const PlanningPage = () => {
  const [customerEmail, setCustomerEmail] = useState('customer@example.com'); // In real app, get from auth
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isGuestDialogOpen, setIsGuestDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [guestFilter, setGuestFilter] = useState('all');
  const [rsvpFilter, setRsvpFilter] = useState('all');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state for creating checklist
  const [formData, setFormData] = useState({
    weddingDate: '',
    venueCity: '',
    budgetTotal: '',
    guestCount: '',
  });

  // Form state for adding guest
  const [guestFormData, setGuestFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    relationship: '',
    side: 'mutual' as 'bride' | 'groom' | 'mutual',
    plusOneAllowed: false,
    plusOneName: '',
    dietaryRestrictions: '',
    notes: '',
  });

  const { data: checklist, isLoading } = useQuery({
    queryKey: ['checklist', customerEmail],
    queryFn: () => backend.planning.getChecklist({ customerEmail }),
    enabled: !!customerEmail,
  });

  const { data: timeline } = useQuery({
    queryKey: ['timeline', checklist?.id],
    queryFn: () => backend.planning.getTimeline({ checklistId: checklist!.id }),
    enabled: !!checklist?.id,
  });

  const { data: guests } = useQuery({
    queryKey: ['guests', checklist?.id, guestFilter, rsvpFilter],
    queryFn: () => backend.planning.getGuests({ 
      checklistId: checklist!.id,
      side: guestFilter !== 'all' ? guestFilter : undefined,
      rsvpStatus: rsvpFilter !== 'all' ? rsvpFilter : undefined,
    }),
    enabled: !!checklist?.id,
  });

  const createChecklistMutation = useMutation({
    mutationFn: backend.planning.createChecklist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] });
      setIsCreateDialogOpen(false);
      setFormData({ weddingDate: '', venueCity: '', budgetTotal: '', guestCount: '' });
      toast({
        title: "Success",
        description: "Wedding checklist created successfully!",
      });
    },
    onError: (error) => {
      console.error('Error creating checklist:', error);
      toast({
        title: "Error",
        description: "Failed to create wedding checklist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: backend.planning.updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] });
      queryClient.invalidateQueries({ queryKey: ['timeline'] });
      toast({
        title: "Success",
        description: "Task updated successfully!",
      });
    },
    onError: (error) => {
      console.error('Error updating task:', error);
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateBudgetMutation = useMutation({
    mutationFn: backend.planning.updateBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] });
      toast({
        title: "Success",
        description: "Budget updated successfully!",
      });
    },
    onError: (error) => {
      console.error('Error updating budget:', error);
      toast({
        title: "Error",
        description: "Failed to update budget. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addGuestMutation = useMutation({
    mutationFn: backend.planning.addGuest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests'] });
      setIsGuestDialogOpen(false);
      setGuestFormData({
        name: '', email: '', phone: '', address: '', relationship: '',
        side: 'mutual', plusOneAllowed: false, plusOneName: '',
        dietaryRestrictions: '', notes: '',
      });
      toast({
        title: "Success",
        description: "Guest added successfully!",
      });
    },
    onError: (error) => {
      console.error('Error adding guest:', error);
      toast({
        title: "Error",
        description: "Failed to add guest. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateGuestMutation = useMutation({
    mutationFn: backend.planning.updateGuest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests'] });
      toast({
        title: "Success",
        description: "Guest updated successfully!",
      });
    },
    onError: (error) => {
      console.error('Error updating guest:', error);
      toast({
        title: "Error",
        description: "Failed to update guest. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    createChecklistMutation.mutate({
      customerEmail,
      weddingDate: formData.weddingDate || undefined,
      venueCity: formData.venueCity || undefined,
      budgetTotal: formData.budgetTotal ? parseInt(formData.budgetTotal) * 100 : undefined, // Convert to cents
      guestCount: formData.guestCount ? parseInt(formData.guestCount) : undefined,
    });
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checklist?.id) return;
    
    addGuestMutation.mutate({
      checklistId: checklist.id,
      ...guestFormData,
    });
  };

  const handleTaskToggle = (taskId: number, isCompleted: boolean) => {
    updateTaskMutation.mutate({
      taskId,
      isCompleted: !isCompleted,
    });
  };

  const handleRsvpUpdate = (guestId: number, rsvpStatus: string) => {
    updateGuestMutation.mutate({
      guestId,
      rsvpStatus: rsvpStatus as any,
    });
  };

  const handleBudgetUpdate = (budgetId: number, field: string, value: number) => {
    updateBudgetMutation.mutate({
      budgetId,
      [field]: value * 100, // Convert to cents
    });
  };

  const filteredTasks = checklist?.tasks.filter(task => {
    const matchesCategory = selectedCategory === 'all' || task.categoryName.toLowerCase().includes(selectedCategory.toLowerCase());
    const matchesSearch = searchQuery === '' || 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }) || [];

  const categories = checklist?.tasks.reduce((acc, task) => {
    if (!acc.includes(task.categoryName)) {
      acc.push(task.categoryName);
    }
    return acc;
  }, [] as string[]) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-200 rounded-lg" />
                ))}
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 rounded-lg" />
                <div className="h-48 bg-gray-200 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!checklist) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-sage-100 to-dusty-rose-100 rounded-full flex items-center justify-center">
              <Calendar className="h-12 w-12 text-sage-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Start Planning Your Dream Wedding
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Create your personalized wedding checklist and stay organized throughout your planning journey
            </p>
            
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600">
                  <Plus className="h-5 w-5 mr-2" />
                  Create Wedding Checklist
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Your Wedding Checklist</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateChecklist} className="space-y-4">
                  <div>
                    <Label htmlFor="weddingDate">Wedding Date (Optional)</Label>
                    <Input
                      id="weddingDate"
                      type="date"
                      value={formData.weddingDate}
                      onChange={(e) => setFormData({ ...formData, weddingDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="venueCity">Venue City (Optional)</Label>
                    <Input
                      id="venueCity"
                      placeholder="e.g., New York, Los Angeles"
                      value={formData.venueCity}
                      onChange={(e) => setFormData({ ...formData, venueCity: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="budgetTotal">Total Budget (Optional)</Label>
                    <Input
                      id="budgetTotal"
                      type="number"
                      placeholder="e.g., 15000"
                      value={formData.budgetTotal}
                      onChange={(e) => setFormData({ ...formData, budgetTotal: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="guestCount">Guest Count (Optional)</Label>
                    <Input
                      id="guestCount"
                      type="number"
                      placeholder="e.g., 150"
                      value={formData.guestCount}
                      onChange={(e) => setFormData({ ...formData, guestCount: e.target.value })}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600"
                    disabled={createChecklistMutation.isPending}
                  >
                    {createChecklistMutation.isPending ? 'Creating...' : 'Create Checklist'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Wedding Planning Dashboard
          </h1>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              {checklist.weddingDate && (
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(checklist.weddingDate).toLocaleDateString()}</span>
                </div>
              )}
              {checklist.venueCity && (
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{checklist.venueCity}</span>
                </div>
              )}
              {checklist.guestCount && (
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{checklist.guestCount} guests</span>
                </div>
              )}
            </div>
            <Badge variant="outline" className="border-sage-200 text-sage-700">
              {checklist.progressPercentage}% Complete
            </Badge>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Target className="h-5 w-5 text-sage-600" />
                <span>Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Tasks Completed</span>
                  <span>{checklist.completedTasks}/{checklist.totalTasks}</span>
                </div>
                <Progress value={checklist.progressPercentage} className="h-2" />
                <p className="text-xs text-gray-500">
                  {checklist.totalTasks - checklist.completedTasks} tasks remaining
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span>Budget</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Spent</span>
                  <span>${(checklist.totalBudgetSpent / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Allocated</span>
                  <span>${(checklist.totalBudgetAllocated / 100).toLocaleString()}</span>
                </div>
                <Progress 
                  value={checklist.totalBudgetAllocated > 0 ? (checklist.totalBudgetSpent / checklist.totalBudgetAllocated) * 100 : 0} 
                  className="h-2" 
                />
                <p className="text-xs text-gray-500">
                  ${(checklist.budgetRemaining / 100).toLocaleString()} remaining
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span>Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {checklist.weddingDate ? (
                  <>
                    <div className="text-2xl font-bold text-gray-900">
                      {Math.max(0, Math.ceil((new Date(checklist.weddingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
                    </div>
                    <p className="text-sm text-gray-600">days until wedding</p>
                    {timeline && timeline.overdueEvents.length > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        {timeline.overdueEvents.length} overdue
                      </Badge>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-gray-500">Set your wedding date to see countdown</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Users className="h-5 w-5 text-purple-600" />
                <span>Guests</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {guests ? (
                  <>
                    <div className="text-2xl font-bold text-gray-900">
                      {guests.totalGuests}
                    </div>
                    <p className="text-sm text-gray-600">total guests</p>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Attending: {guests.attendingGuests}</span>
                      <span>Pending: {guests.pendingRsvp}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">No guests added yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tasks" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="tasks">
              <CheckSquare className="h-4 w-4 mr-2" />
              Tasks
            </TabsTrigger>
            <TabsTrigger value="budget">
              <DollarSign className="h-4 w-4 mr-2" />
              Budget
            </TabsTrigger>
            <TabsTrigger value="guests">
              <Users className="h-4 w-4 mr-2" />
              Guests
            </TabsTrigger>
            <TabsTrigger value="timeline">
              <Calendar className="h-4 w-4 mr-2" />
              Timeline
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category.toLowerCase()}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tasks List */}
            <div className="space-y-4">
              {filteredTasks.map((task) => (
                <Card key={task.id} className={`transition-all duration-200 ${task.isCompleted ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <button
                        onClick={() => handleTaskToggle(task.id, task.isCompleted)}
                        className="mt-1 flex-shrink-0"
                        disabled={updateTaskMutation.isPending}
                      >
                        {task.isCompleted ? (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        ) : (
                          <Circle className="h-6 w-6 text-gray-400 hover:text-sage-600 transition-colors" />
                        )}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className={`text-lg font-semibold ${task.isCompleted ? 'text-green-800 line-through' : 'text-gray-900'}`}>
                              {task.title}
                            </h3>
                            <p className={`text-sm ${task.isCompleted ? 'text-green-600' : 'text-gray-600'}`}>
                              {task.description}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2 ml-4">
                            <Badge variant="outline" className="border-sage-200 text-sage-700">
                              {task.categoryName}
                            </Badge>
                            {task.isEssential && (
                              <Badge variant="destructive" className="text-xs">
                                Essential
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          {task.dueDate && (
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                            </div>
                          )}
                          {task.estimatedCost > 0 && (
                            <div className="flex items-center space-x-1">
                              <DollarSign className="h-4 w-4" />
                              <span>Est: ${(task.estimatedCost / 100).toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{task.timelineWeeksBefore} weeks before</span>
                          </div>
                        </div>

                        {task.tips && (
                          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-800">
                              <strong>Tip:</strong> {task.tips}
                            </p>
                          </div>
                        )}

                        {task.notes && (
                          <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                            <p className="text-sm text-gray-700">
                              <strong>Notes:</strong> {task.notes}
                            </p>
                          </div>
                        )}

                        {task.vendorName && (
                          <div className="mt-2">
                            <span className="text-sm text-gray-600">
                              <strong>Vendor:</strong> {task.vendorName}
                            </span>
                          </div>
                        )}

                        {task.actualCost && (
                          <div className="mt-2">
                            <span className="text-sm text-gray-600">
                              <strong>Actual Cost:</strong> ${(task.actualCost / 100).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTasks.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No tasks found</h3>
                <p className="text-gray-600">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="budget" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {checklist.budget.map((category) => (
                <Card key={category.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Allocated</span>
                        <span className="font-medium">${(category.allocatedAmount / 100).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Spent</span>
                        <span className="font-medium">${(category.spentAmount / 100).toLocaleString()}</span>
                      </div>
                      <Progress value={category.percentageUsed} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>Remaining</span>
                        <span className={`font-medium ${category.remainingAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ${(category.remainingAmount / 100).toLocaleString()}
                        </span>
                      </div>
                      {category.percentageUsed > 100 && (
                        <Badge variant="destructive" className="w-full justify-center">
                          Over Budget
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="guests" className="space-y-6">
            {/* Guest Management Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl font-semibold text-gray-900">Guest List</h2>
                {guests && (
                  <Badge variant="outline" className="border-purple-200 text-purple-700">
                    {guests.totalGuests} Total Guests
                  </Badge>
                )}
              </div>
              <Dialog open={isGuestDialogOpen} onOpenChange={setIsGuestDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Guest
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add New Guest</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddGuest} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="guestName">Name *</Label>
                        <Input
                          id="guestName"
                          value={guestFormData.name}
                          onChange={(e) => setGuestFormData({ ...guestFormData, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="guestSide">Side</Label>
                        <Select value={guestFormData.side} onValueChange={(value) => setGuestFormData({ ...guestFormData, side: value as any })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bride">Bride</SelectItem>
                            <SelectItem value="groom">Groom</SelectItem>
                            <SelectItem value="mutual">Mutual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="guestEmail">Email</Label>
                        <Input
                          id="guestEmail"
                          type="email"
                          value={guestFormData.email}
                          onChange={(e) => setGuestFormData({ ...guestFormData, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="guestPhone">Phone</Label>
                        <Input
                          id="guestPhone"
                          value={guestFormData.phone}
                          onChange={(e) => setGuestFormData({ ...guestFormData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="guestRelationship">Relationship</Label>
                      <Input
                        id="guestRelationship"
                        placeholder="e.g., Friend, Family, Colleague"
                        value={guestFormData.relationship}
                        onChange={(e) => setGuestFormData({ ...guestFormData, relationship: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="guestAddress">Address</Label>
                      <Textarea
                        id="guestAddress"
                        value={guestFormData.address}
                        onChange={(e) => setGuestFormData({ ...guestFormData, address: e.target.value })}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="plusOne"
                        checked={guestFormData.plusOneAllowed}
                        onChange={(e) => setGuestFormData({ ...guestFormData, plusOneAllowed: e.target.checked })}
                      />
                      <Label htmlFor="plusOne">Allow Plus One</Label>
                    </div>
                    {guestFormData.plusOneAllowed && (
                      <div>
                        <Label htmlFor="plusOneName">Plus One Name</Label>
                        <Input
                          id="plusOneName"
                          value={guestFormData.plusOneName}
                          onChange={(e) => setGuestFormData({ ...guestFormData, plusOneName: e.target.value })}
                        />
                      </div>
                    )}
                    <div>
                      <Label htmlFor="dietaryRestrictions">Dietary Restrictions</Label>
                      <Input
                        id="dietaryRestrictions"
                        value={guestFormData.dietaryRestrictions}
                        onChange={(e) => setGuestFormData({ ...guestFormData, dietaryRestrictions: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="guestNotes">Notes</Label>
                      <Textarea
                        id="guestNotes"
                        value={guestFormData.notes}
                        onChange={(e) => setGuestFormData({ ...guestFormData, notes: e.target.value })}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600"
                      disabled={addGuestMutation.isPending}
                    >
                      {addGuestMutation.isPending ? 'Adding...' : 'Add Guest'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Guest Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Select value={guestFilter} onValueChange={setGuestFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by Side" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sides</SelectItem>
                  <SelectItem value="bride">Bride's Side</SelectItem>
                  <SelectItem value="groom">Groom's Side</SelectItem>
                  <SelectItem value="mutual">Mutual</SelectItem>
                </SelectContent>
              </Select>
              <Select value={rsvpFilter} onValueChange={setRsvpFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by RSVP" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All RSVP Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="attending">Attending</SelectItem>
                  <SelectItem value="not_attending">Not Attending</SelectItem>
                  <SelectItem value="maybe">Maybe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Guest Statistics */}
            {guests && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900">{guests.totalGuests}</div>
                    <p className="text-sm text-gray-600">Total</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{guests.attendingGuests}</div>
                    <p className="text-sm text-gray-600">Attending</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">{guests.notAttendingGuests}</div>
                    <p className="text-sm text-gray-600">Not Attending</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{guests.pendingRsvp}</div>
                    <p className="text-sm text-gray-600">Pending</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{guests.invitationsSent}</div>
                    <p className="text-sm text-gray-600">Invited</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Guest List */}
            {guests && guests.guests.length > 0 ? (
              <div className="space-y-4">
                {guests.guests.map((guest) => (
                  <Card key={guest.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{guest.name}</h3>
                            <Badge variant="outline" className={`
                              ${guest.side === 'bride' ? 'border-pink-200 text-pink-700' : 
                                guest.side === 'groom' ? 'border-blue-200 text-blue-700' : 
                                'border-purple-200 text-purple-700'}
                            `}>
                              {guest.side}
                            </Badge>
                            <Badge variant={
                              guest.rsvpStatus === 'attending' ? 'default' :
                              guest.rsvpStatus === 'not_attending' ? 'destructive' :
                              guest.rsvpStatus === 'maybe' ? 'secondary' : 'outline'
                            }>
                              {guest.rsvpStatus.replace('_', ' ')}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            {guest.email && (
                              <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4" />
                                <span>{guest.email}</span>
                              </div>
                            )}
                            {guest.phone && (
                              <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4" />
                                <span>{guest.phone}</span>
                              </div>
                            )}
                            {guest.relationship && (
                              <div className="flex items-center space-x-2">
                                <Heart className="h-4 w-4" />
                                <span>{guest.relationship}</span>
                              </div>
                            )}
                            {guest.plusOneAllowed && (
                              <div className="flex items-center space-x-2">
                                <Users className="h-4 w-4" />
                                <span>Plus One: {guest.plusOneName || 'Allowed'}</span>
                              </div>
                            )}
                          </div>

                          {guest.dietaryRestrictions && (
                            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                              <p className="text-sm text-yellow-800">
                                <strong>Dietary:</strong> {guest.dietaryRestrictions}
                              </p>
                            </div>
                          )}

                          {guest.notes && (
                            <div className="mt-3 p-2 bg-gray-50 border border-gray-200 rounded">
                              <p className="text-sm text-gray-700">
                                <strong>Notes:</strong> {guest.notes}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col space-y-2 ml-4">
                          <Select 
                            value={guest.rsvpStatus} 
                            onValueChange={(value) => handleRsvpUpdate(guest.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="attending">Attending</SelectItem>
                              <SelectItem value="not_attending">Not Attending</SelectItem>
                              <SelectItem value="maybe">Maybe</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Users className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No guests added yet</h3>
                <p className="text-gray-600 mb-4">
                  Start building your guest list by adding your first guest
                </p>
                <Button onClick={() => setIsGuestDialogOpen(true)} variant="outline">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add First Guest
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            {timeline ? (
              <>
                {/* Timeline Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        <span>Wedding Countdown</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900 mb-2">
                        {timeline.daysUntilWedding}
                      </div>
                      <p className="text-sm text-gray-600">days until your wedding</p>
                      {timeline.weddingDate && (
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(timeline.weddingDate).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        <span>Upcoming Tasks</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-gray-900 mb-2">
                        {timeline.upcomingEvents.length}
                      </div>
                      <p className="text-sm text-gray-600">tasks due in next 30 days</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <span>Overdue Tasks</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600 mb-2">
                        {timeline.overdueEvents.length}
                      </div>
                      <p className="text-sm text-gray-600">tasks past due date</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Overdue Tasks */}
                {timeline.overdueEvents.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold text-red-600 mb-4 flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2" />
                      Overdue Tasks
                    </h3>
                    <div className="space-y-3">
                      {timeline.overdueEvents.map((event) => (
                        <Card key={event.id} className="border-red-200 bg-red-50">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold text-red-900">{event.title}</h4>
                                <p className="text-sm text-red-700">{event.description}</p>
                                <p className="text-xs text-red-600 mt-1">
                                  Due: {event.dueDate ? new Date(event.dueDate).toLocaleDateString() : 'No due date'}
                                </p>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleTaskToggle(event.id, event.isCompleted)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Mark Complete
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upcoming Tasks */}
                {timeline.upcomingEvents.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold text-blue-600 mb-4 flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2" />
                      Upcoming Tasks (Next 30 Days)
                    </h3>
                    <div className="space-y-3">
                      {timeline.upcomingEvents.map((event) => (
                        <Card key={event.id} className="border-blue-200 bg-blue-50">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold text-blue-900">{event.title}</h4>
                                <p className="text-sm text-blue-700">{event.description}</p>
                                <p className="text-xs text-blue-600 mt-1">
                                  Due: {event.dueDate ? new Date(event.dueDate).toLocaleDateString() : 'No due date'}
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleTaskToggle(event.id, event.isCompleted)}
                                className="border-blue-300 text-blue-700 hover:bg-blue-100"
                              >
                                Mark Complete
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Complete Timeline */}
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Complete Timeline</h3>
                  <div className="space-y-4">
                    {timeline.events.map((event) => (
                      <Card key={event.id} className={`${event.isCompleted ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-4">
                            <button
                              onClick={() => handleTaskToggle(event.id, event.isCompleted)}
                              className="mt-1 flex-shrink-0"
                            >
                              {event.isCompleted ? (
                                <CheckCircle className="h-5 w-5 text-green-600" />
                              ) : (
                                <Circle className="h-5 w-5 text-gray-400 hover:text-sage-600 transition-colors" />
                              )}
                            </button>
                            
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h4 className={`font-semibold ${event.isCompleted ? 'text-green-800 line-through' : 'text-gray-900'}`}>
                                    {event.title}
                                  </h4>
                                  <p className={`text-sm ${event.isCompleted ? 'text-green-600' : 'text-gray-600'}`}>
                                    {event.description}
                                  </p>
                                </div>
                                <Badge variant="outline" className="border-sage-200 text-sage-700">
                                  {event.categoryName}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                {event.dueDate && (
                                  <div className="flex items-center space-x-1">
                                    <Calendar className="h-4 w-4" />
                                    <span>{new Date(event.dueDate).toLocaleDateString()}</span>
                                  </div>
                                )}
                                <div className="flex items-center space-x-1">
                                  <Clock className="h-4 w-4" />
                                  <span>{event.timelineWeeksBefore} weeks before</span>
                                </div>
                                {event.estimatedCost > 0 && (
                                  <div className="flex items-center space-x-1">
                                    <DollarSign className="h-4 w-4" />
                                    <span>${(event.estimatedCost / 100).toLocaleString()}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Timeline Not Available</h3>
                <p className="text-gray-600">Set your wedding date to see your planning timeline</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PlanningPage;
