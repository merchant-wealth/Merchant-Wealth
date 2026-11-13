"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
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
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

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
  const { user } = useAuth();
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
        .from('users' as any)
        .select('*', { count: 'exact', head: true });

      const { count: goalCount } = await supabase
        .from('goals' as any)
        .select('*', { count: 'exact', head: true });

      const { count: blogCount } = await supabase
        .from('blogs')
        .select('*', { count: 'exact', head: true });

      const { count: reviewCount } = await supabase
        .from('reviews' as any)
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
    <div className="flex-1 flex flex-col w-full">
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/admin">
                  Merchant Wealth
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage className="capitalize">
                  {activeTab === 'overview' ? 'Dashboard Overview' : activeTab.replace('-', ' ')}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {activeTab === 'overview' && (
            <AnalyticsDashboard />
          )}

          {activeTab === 'blogs' && <BlogManager />}

          {activeTab === 'clients' && <ClientManagement />}

          {activeTab === 'messages' && <ContactManager />}

          {activeTab === 'users' && <UserManagement />}

          {activeTab === 'newsletter' && <NewsletterManager />}

          {activeTab === 'settings' && <SettingsPanel />}
        </div>
    </div>
  );
};

const AdminPanel = () => {
  return <AdminDashboard />;
};

export default AdminPanel;