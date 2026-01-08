"use client";

import { Home, ListOrdered, LogOut, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

interface SidebarProps {
  isOpen: boolean;
  closeSidebar: () => void;
}

export default function Sidebar({ isOpen, closeSidebar }: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { name: "Home", icon: Home, link: "/dashboard" },
    { name: "Users", icon: Users, link: "/users" },
    { name: "Moderators", icon: User, link: "/moderator" },
    { name: "Orders", icon: ListOrdered, link: "/order" },
  ];

  const bottomItem = { name: "Logout", icon: LogOut, link: "/logout" };

  const isActive = (link: string) => pathname === link || pathname.startsWith(link);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white shadow-xl md:shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center justify-center border-b border-gray-200">
          <h2 className="text-2xl font-bold text-indigo-600">AdminHub</h2>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.link);

            return (
              <Link
                key={item.name}
                href={item.link}
                onClick={closeSidebar}
                className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all mb-1 ${
                  active
                    ? "bg-indigo-100 text-indigo-700 font-medium shadow-sm"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout at Bottom */}
        <div className="border-t border-gray-200 px-4 py-4">
          <Link
            href={bottomItem.link}
            onClick={closeSidebar}
            className="flex items-center gap-4 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all"
          >
            <bottomItem.icon size={20} />
            <span>{bottomItem.name}</span>
          </Link>
        </div>
      </aside>
    </>
  );
}