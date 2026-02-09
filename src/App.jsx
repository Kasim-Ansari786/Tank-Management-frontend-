import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

// Layouts
import DashboardLayout from "./components/layout/DashboardLayout";

// Pages (Placeholder imports - ensure these files exist in /pages)
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tanks from "./pages/Tanks";
import Deliveries from "./pages/Deliveries";
import Tankers from "./pages/Tankers";
import Drivers from "./pages/Drivers";
import Receivers from "./pages/Receivers";
import DailyReport from "./pages/reports/DailyReport";
import TankUsageReport from "./pages/reports/TankUsageReport";
import DriverReport from "./pages/reports/DriverReport";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Registration from "./pages/Registration";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          {/* UI Feedback Components */}
          <Toaster />
          <Sonner />
          
          <BrowserRouter>
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<Login />} />
              
              {/* Redirect root to dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              {/* Protected Routes inside Dashboard Layout */}
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tanks" element={<Tanks />} />
                <Route path="/deliveries" element={<Deliveries />} />
                <Route path="/tankers" element={<Tankers />} />
                <Route path="/drivers" element={<Drivers />} />
                <Route path="/receivers" element={<Receivers />} />
                
                {/* Nested Report Routes */}
                <Route path="/reports/daily" element={<DailyReport />} />
                <Route path="/reports/tank-usage" element={<TankUsageReport />} />
                <Route path="/reports/driver" element={<DriverReport />} />
                
                <Route path="/settings" element={<Settings />} />
                <Route path="/register" element={<Registration />} />
              </Route>
              
              {/* Catch-all 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;