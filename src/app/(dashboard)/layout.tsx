"use client";

import React, { ReactNode, useState } from "react";
import Sidebar from "@/src/components/dashboard/shared/Sidebar";
import Topbar from "@/src/components/dashboard/shared/Topbar";

interface LayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} closeSidebar={closeSidebar} />

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-auto">
        <Topbar toggleSidebar={toggleSidebar} />

        <main className="p-4 bg-gray-50 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
