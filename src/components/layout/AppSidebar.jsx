import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Droplets,
  LayoutDashboard,
  Container,
  Truck,
  Users,
  UserPlus ,
  UserCheck,
  FileText,
  Settings,
  LogOut,
  Gauge,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mainMenuItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Tank Management", url: "/tanks", icon: Container },
  { title: "Water Delivery", url: "/deliveries", icon: Truck },
  { title: "Tankers", url: "/tankers", icon: Gauge },
  { title: "Drivers", url: "/drivers", icon: Users },
  { title: "Receivers", url: "/receivers", icon: UserCheck },
];

const reportMenuItems = [
  { title: "Daily Report", url: "/reports/daily", icon: FileText },
  { title: "Tank Usage", url: "/reports/tank-usage", icon: Activity },
  { title: "Driver Report", url: "/reports/driver", icon: Users },
];

const AppSidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { state } = useSidebar();
  const location = useLocation();
  const collapsed = state === "collapsed";

  const isActive = (path) => location.pathname === path;

  return (
    <Sidebar
      className={cn(
        "border-r-0 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
      collapsible="icon"
    >
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 water-gradient rounded-xl shadow-water">
            <Droplets className="h-6 w-6 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="font-heading font-bold text-sidebar-foreground">
                WaterTank
              </h2>
              <p className="text-xs text-sidebar-foreground/60">Management</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {/* Main Menu Group */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
            {!collapsed && "Main Menu"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sidebar-foreground/80 transition-all hover:bg-sidebar-accent/20 hover:text-sidebar-foreground",
                        isActive(item.url) &&
                          "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-md",
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Reports Group */}
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
            {!collapsed && "Reports"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {reportMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sidebar-foreground/80 transition-all hover:bg-sidebar-accent/20 hover:text-sidebar-foreground",
                        isActive(item.url) &&
                          "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-md",
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin Group (Conditional) */}
        {isAdmin() && (
          <SidebarGroup className="mt-4">
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
              {!collapsed && "Admin"}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to="/settings"
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sidebar-foreground/80 transition-all hover:bg-sidebar-accent/20 hover:text-sidebar-foreground",
                        isActive("/settings") &&
                          "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-md",
                      )}
                    >
                      <Settings className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>Settings</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to="/register"
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sidebar-foreground/80 transition-all hover:bg-sidebar-accent/20 hover:text-sidebar-foreground",
                        isActive("/register") &&
                          "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-md",
                      )}
                    >
                      <UserPlus className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>Register User</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-sidebar-accent/30 flex items-center justify-center text-sidebar-foreground font-medium">
              {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {user?.name || user?.username}
                </p>
                <p className="text-xs text-sidebar-foreground/60 capitalize">
                  {String(user?.role || '').toLowerCase()}
                </p>
              </div>
            )}
          <button
            onClick={logout}
            className="p-2 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/20 transition-colors"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
