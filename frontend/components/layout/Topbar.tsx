"use client";

import * as React from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Bell, Menu, User, LogOut, Settings, Hospital } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TopbarProps {
  pageTitle: string;
  userName?: string;
  userRole?: "patient" | "doctor" | "admin" | string;
  userEmail?: string;
  navItems?: Array<{ label: string; href: string; icon: React.ReactNode }>;
  onLogout?: () => void;
  className?: string;
}

export function Topbar({
  pageTitle,
  userName,
  userRole,
  userEmail,
  navItems = [],
  onLogout,
  className,
}: TopbarProps) {
  const { data: session } = useSession();

  const activeName = userName || session?.user?.name || "Clinical User";
  const activeRole = userRole || (session?.user?.role as string) || "patient";
  const activeEmail = userEmail || session?.user?.email || "user@hospital.test";

  const handleSignOut = () => {
    if (onLogout) {
      onLogout();
    } else {
      signOut({ callbackUrl: "/login" });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "doctor":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "patient":
      default:
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {/* Mobile menu sheet trigger */}
        {navItems.length > 0 && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden text-slate-600">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
                  M
                </div>
                <span className="font-bold text-slate-900">MediQueue</span>
              </div>
              <nav className="p-4 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 font-medium"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        )}

        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-bold text-slate-900 tracking-tight sm:text-xl">
            {pageTitle}
          </h1>
          <Badge
            variant="outline"
            className={cn("hidden sm:inline-flex capitalize text-[11px] font-semibold border", getRoleBadgeVariant(activeRole))}
          >
            {activeRole}
          </Badge>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="relative text-slate-500 hover:text-slate-800"
          aria-label="View notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-blue-600" />
        </Button>

        {/* User Menu Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 p-0.5">
              <Avatar className="h-8 w-8 border border-slate-200 bg-blue-50 text-blue-700 font-semibold text-xs">
                <AvatarFallback>{getInitials(activeName)}</AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-xs font-semibold text-slate-900 leading-none truncate max-w-[120px]">
                  {activeName}
                </p>
                <p className="text-[10px] text-slate-500 capitalize leading-tight mt-0.5">
                  {activeRole}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-semibold text-slate-900">{activeName}</p>
              <p className="text-xs text-slate-500 font-normal truncate">{activeEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/${activeRole}/dashboard`} className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>My Dashboard</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" className="cursor-pointer">
                <Hospital className="mr-2 h-4 w-4" />
                <span>Hospital Home</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-red-600 cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default Topbar;
