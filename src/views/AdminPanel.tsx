"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import AdminLogin from "@/components/admin/AdminLogin";
import BlogManager from "@/components/admin/BlogManager";
import ClientManagement from "@/components/admin/ClientManagement";
import ContactManager from "@/components/admin/ContactManager";
import UserManagement from "@/components/admin/UserManagement";
import SettingsPanel from "@/components/admin/SettingsPanel";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import NewsletterManager from "@/components/admin/NewsletterManager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, FileText, Users, TrendingUp, Mail } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface Stats {
  totalClients: number;
  activeGoals: number;
  blogPosts: number;
  reviewsCompleted: number;
}

const AdminDashboard = () => {
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  // Keep activeTab in sync when URL search params change (sidebar navigation)
  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);
  const [stats, setStats] = useState<Stats>({
    totalClients: 0,
    activeGoals: 0,
    blogPosts: 0,
    reviewsCompleted: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAdminAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    try {
      setLoading(true);

      const { count: clientCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      const { count: goalCount } = await supabase
        .from('client_goals')
        .select('*', { count: 'exact', head: true });

      const { count: blogCount } = await supabase
        .from('blogs')
        .select('*', { count: 'exact', head: true });

      const { count: reviewCount } = await supabase
        .from('yearly_reviews')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalClients: clientCount || 0,
        activeGoals: goalCount || 0,
        blogPosts: blogCount || 0,
        reviewsCompleted: reviewCount || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard statistics',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar is now handled by layout */}

      <main className="flex-1 overflow-auto">
        <div className="border-b p-4 flex items-center gap-4">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold capitalize">
            {activeTab === 'overview' ? 'Dashboard Overview' : activeTab.replace('-', ' ')}
          </h1>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <AnalyticsDashboard />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : stats.totalClients}
                    </div>
                    <p className="text-xs text-muted-foreground">Registered users</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : stats.activeGoals}
                    </div>
                    <p className="text-xs text-muted-foreground">Client goals created</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Blog Posts</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : stats.blogPosts}
                    </div>
                    <p className="text-xs text-muted-foreground">Published articles</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reviews Completed</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : stats.reviewsCompleted}
                    </div>
                    <p className="text-xs text-muted-foreground">Yearly reviews done</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common administrative tasks</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button
                      onClick={() => setActiveTab('blogs')}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Create New Blog Post
                    </Button>
                    <Button
                      onClick={() => setActiveTab('clients')}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Add Client Goal
                    </Button>
                    <Button
                      onClick={() => setActiveTab('users')}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Manage Users
                    </Button>
                    <Button
                      onClick={() => setActiveTab('newsletter')}
                      className="w-full justify-start"
                      variant="outline"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Newsletter Subscribers
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Status</CardTitle>
                    <CardDescription>Current system information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Database</span>
                      <span className="text-sm text-green-600 font-medium">Online</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Admin User</span>
                      <span className="text-sm text-green-600 font-medium">Active</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'blogs' && <BlogManager />}

          {activeTab === 'clients' && <ClientManagement />}

          {activeTab === 'messages' && <ContactManager />}

          {activeTab === 'users' && <UserManagement />}

          {activeTab === 'newsletter' && <NewsletterManager />}

          {activeTab === 'settings' && <SettingsPanel />}
        </div>
      </main>
    </div>

  );
};

const AdminPanel = () => {
  return <AdminPanelContent />;
};

const AdminPanelContent = () => {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  return <AdminDashboard />;
};

export default AdminPanel;