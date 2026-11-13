import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Edit2, Users, Target, MessageSquare, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Client {
  id: string;
  full_name: string;
  phone?: string;
  // user_id removed as it doesn't exist on profiles table
}

interface Goal {
  id: string;
  user_id: string;
  goal_name: string;
  target_amount: number;
  target_year: number;
  current_corpus: number;
  client_name?: string;
}

interface Recommendation {
  id: string;
  user_id: string;
  recommendation_text: string;
  recommendation_type: string;
  priority: number;
  is_active: boolean;
  client_name?: string;
}

interface Review {
  id: string;
  user_id: string;
  review_year: number;
  review_title: string;
  review_content: string;
  pdf_url?: string;
  client_name?: string;
}

const ClientManagement = () => {
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [goalForm, setGoalForm] = useState({
    user_id: '',
    goal_name: '',
    target_amount: '',
    target_year: new Date().getFullYear() + 1,
    current_corpus: '0'
  });

  const [recommendationForm, setRecommendationForm] = useState({
    user_id: '',
    recommendation_text: '',
    recommendation_type: 'general',
    priority: 1
  });

  const [reviewForm, setReviewForm] = useState({
    user_id: '',
    review_year: new Date().getFullYear(),
    review_title: '',
    review_content: '',
    pdf_url: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load clients (users)
      const { data: clientsData, error: clientsError } = await supabase
        .from('users' as any)
        .select('*')
        .order('full_name');

      if (clientsError) throw clientsError;
      setClients(clientsData || []);

      // Load goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('goals' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (goalsError) throw goalsError;

      // Add client names to goals
      const goalsWithNames = await Promise.all(
        (goalsData || []).map(async (goal) => {
          // Fix: use c.id instead of c.user_id
          const client = (clientsData || []).find((c: Client) => c.id === goal.user_id);
          return {
            ...goal,
            client_name: client?.full_name || 'Unknown Client'
          };
        })
      );
      setGoals(goalsWithNames);

      // Load recommendations
      const { data: recommendationsData, error: recommendationsError } = await supabase
        .from('recommendations' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (recommendationsError) throw recommendationsError;

      // Add client names to recommendations
      const recommendationsWithNames = await Promise.all(
        (recommendationsData || []).map(async (rec) => {
          // Fix: use c.id instead of c.user_id
          const client = (clientsData || []).find((c: Client) => c.id === rec.user_id);
          return {
            ...rec,
            client_name: client?.full_name || 'Unknown Client'
          };
        })
      );
      setRecommendations(recommendationsWithNames);

      // Load reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews' as any)
        .select('*')
        .order('review_year', { ascending: false });

      if (reviewsError) throw reviewsError;

      // Add client names to reviews
      const reviewsWithNames = await Promise.all(
        (reviewsData || []).map(async (review) => {
          // Fix: use c.id instead of c.user_id
          const client = (clientsData || []).find((c: Client) => c.id === review.user_id);
          return {
            ...review,
            client_name: client?.full_name || 'Unknown Client'
          };
        })
      );
      setReviews(reviewsWithNames);

    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    try {
      const { error } = await supabase
        .from('goals' as any)
        .insert([{
          user_id: goalForm.user_id,
          goal_name: goalForm.goal_name,
          target_amount: parseFloat(goalForm.target_amount),
          target_year: goalForm.target_year,
          current_corpus: parseFloat(goalForm.current_corpus)
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Goal created successfully!",
      });

      setGoalForm({
        user_id: '',
        goal_name: '',
        target_amount: '',
        target_year: new Date().getFullYear() + 1,
        current_corpus: '0'
      });

      loadData();
    } catch (error) {
      console.error('Error creating goal:', error);
      toast({
        title: "Error",
        description: "Failed to create goal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateRecommendation = async () => {
    try {
      const { error } = await supabase
        .from('recommendations' as any)
        .insert([recommendationForm]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Recommendation created successfully!",
      });

      setRecommendationForm({
        user_id: '',
        recommendation_text: '',
        recommendation_type: 'general',
        priority: 1
      });

      loadData();
    } catch (error) {
      console.error('Error creating recommendation:', error);
      toast({
        title: "Error",
        description: "Failed to create recommendation. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateReview = async () => {
    try {
      const { error } = await supabase
        .from('reviews' as any)
        .insert([reviewForm]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Review created successfully!",
      });

      setReviewForm({
        user_id: '',
        review_year: new Date().getFullYear(),
        review_title: '',
        review_content: '',
        pdf_url: ''
      });

      loadData();
    } catch (error) {
      console.error('Error creating review:', error);
      toast({
        title: "Error",
        description: "Failed to create review. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      const { error } = await supabase
        .from('goals' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Goal deleted successfully!",
      });

      loadData();
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast({
        title: "Error",
        description: "Failed to delete goal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRecommendation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('recommendations' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Recommendation deleted successfully!",
      });

      loadData();
    } catch (error) {
      console.error('Error deleting recommendation:', error);
      toast({
        title: "Error",
        description: "Failed to delete recommendation. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      const { error } = await supabase
        .from('reviews' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Review deleted successfully!",
      });

      loadData();
    } catch (error) {
      console.error('Error deleting review:', error);
      toast({
        title: "Error",
        description: "Failed to delete review. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Client Management</h2>
          <p className="text-muted-foreground">Manage client goals, recommendations, and reviews</p>
        </div>
      </div>

      <Tabs defaultValue="clients" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="clients" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Clients ({clients.length})
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Goals ({goals.length})
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Recommendations ({recommendations.length})
          </TabsTrigger>
          <TabsTrigger value="reviews" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Reviews ({reviews.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registered Clients</CardTitle>
              <CardDescription>All clients registered on the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {clients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-semibold">{client.full_name || 'No Name'}</h3>
                      <p className="text-sm text-muted-foreground">{client.phone || 'No phone'}</p>
                    </div>
                    {/* Fix: use client.id, and add safe bounds */}
                    <Badge variant="outline">Client ID: {client.id ? client.id.slice(0, 8) : 'N/A'}...</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Goal</CardTitle>
              <CardDescription>Add a financial goal for a client</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="goal-client">Client</Label>
                  <Select value={goalForm.user_id} onValueChange={(value) => setGoalForm(prev => ({ ...prev, user_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        /* Fix: client.id */
                        <SelectItem key={client.id} value={client.id}>
                          {client.full_name || 'No Name'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="goal-name">Goal Name</Label>
                  <Input
                    id="goal-name"
                    value={goalForm.goal_name}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, goal_name: e.target.value }))}
                    placeholder="e.g., House Down Payment"
                  />
                </div>
                <div>
                  <Label htmlFor="target-amount">Target Amount</Label>
                  <Input
                    id="target-amount"
                    type="number"
                    value={goalForm.target_amount}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, target_amount: e.target.value }))}
                    placeholder="₹ Amount"
                  />
                </div>
                <div>
                  <Label htmlFor="target-year">Target Year</Label>
                  <Input
                    id="target-year"
                    type="number"
                    value={goalForm.target_year}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, target_year: parseInt(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label htmlFor="current-corpus">Current Corpus</Label>
                  <Input
                    id="current-corpus"
                    type="number"
                    value={goalForm.current_corpus}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, current_corpus: e.target.value }))}
                    placeholder="₹ Current Amount"
                  />
                </div>
              </div>
              <Button onClick={handleCreateGoal} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Goal
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Existing Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals.map((goal) => (
                  <div key={goal.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{goal.goal_name}</h3>
                        <Badge variant="outline">{goal.client_name}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Target: ₹{goal.target_amount.toLocaleString('en-IN')} by {goal.target_year}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Current: ₹{goal.current_corpus.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Recommendation</CardTitle>
              <CardDescription>Add a personalized recommendation for a client</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client</Label>
                  <Select value={recommendationForm.user_id} onValueChange={(value) => setRecommendationForm(prev => ({ ...prev, user_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        /* Fix: client.id */
                        <SelectItem key={client.id} value={client.id}>
                          {client.full_name || 'No Name'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Type</Label>
                  <Select value={recommendationForm.recommendation_type} onValueChange={(value) => setRecommendationForm(prev => ({ ...prev, recommendation_type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="portfolio">Portfolio</SelectItem>
                      <SelectItem value="goal">Goal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select value={recommendationForm.priority.toString()} onValueChange={(value) => setRecommendationForm(prev => ({ ...prev, priority: parseInt(value) }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">High</SelectItem>
                      <SelectItem value="2">Medium</SelectItem>
                      <SelectItem value="3">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Recommendation Text</Label>
                <Textarea
                  value={recommendationForm.recommendation_text}
                  onChange={(e) => setRecommendationForm(prev => ({ ...prev, recommendation_text: e.target.value }))}
                  placeholder="Enter your recommendation..."
                  rows={4}
                />
              </div>
              <Button onClick={handleCreateRecommendation} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Recommendation
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Existing Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{rec.client_name}</Badge>
                        <Badge variant={rec.priority === 1 ? "default" : "secondary"}>
                          {rec.priority === 1 ? "High" : rec.priority === 2 ? "Medium" : "Low"}
                        </Badge>
                        <Badge variant="outline">{rec.recommendation_type}</Badge>
                      </div>
                      <p className="text-sm">{rec.recommendation_text}</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteRecommendation(rec.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Review</CardTitle>
              <CardDescription>Add an annual mutual fund review for a client</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client</Label>
                  <Select value={reviewForm.user_id} onValueChange={(value) => setReviewForm(prev => ({ ...prev, user_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        /* Fix: client.id */
                        <SelectItem key={client.id} value={client.id}>
                          {client.full_name || 'No Name'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Review Year</Label>
                  <Input
                    type="number"
                    value={reviewForm.review_year}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, review_year: parseInt(e.target.value) }))}
                  />
                </div>
                <div className="col-span-2">
                  <Label>Review Title</Label>
                  <Input
                    value={reviewForm.review_title}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, review_title: e.target.value }))}
                    placeholder="e.g., Annual Portfolio Review 2024"
                  />
                </div>
                <div className="col-span-2">
                  <Label>PDF URL (Optional)</Label>
                  <Input
                    value={reviewForm.pdf_url}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, pdf_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div>
                <Label>Review Content</Label>
                <Textarea
                  value={reviewForm.review_content}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, review_content: e.target.value }))}
                  placeholder="Enter the review content..."
                  rows={6}
                />
              </div>
              <Button onClick={handleCreateReview} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Review
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Existing Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{review.review_title}</h3>
                        <Badge variant="outline">{review.client_name}</Badge>
                        <Badge>{review.review_year}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {review.review_content}
                      </p>
                      {review.pdf_url && (
                        <a href={review.pdf_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                          View PDF →
                        </a>
                      )}
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteReview(review.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientManagement;