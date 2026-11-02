"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SipCalculatorView from "@/views/SipCalculatorView";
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

export default function DashboardCalculatorPage() {
  return (
    <ProtectedRoute>
      <div className="flex-1 flex flex-col w-full">
        {/* Header with Breadcrumb */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border/40 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/dashboard">Merchant Wealth</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>SIP Calculator</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <SipCalculatorView isDashboard={true} />
        </div>
      </div>
    </ProtectedRoute>
  );
}

