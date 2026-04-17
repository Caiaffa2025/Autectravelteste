import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Quotations from "./pages/Quotations";
import Expenses from "./pages/Expenses";
import Employees from "./pages/Employees";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import { Toaster } from "@/components/ui/sonner";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  if (!user) return <Navigate to="/login" />;

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          
          {/* App Routes wrapped in Layout and ProtectedRoute */}
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/cotacoes" element={<ProtectedRoute><Layout><Quotations /></Layout></ProtectedRoute>} />
          <Route path="/despesas" element={<ProtectedRoute><Layout><Expenses /></Layout></ProtectedRoute>} />
          <Route path="/funcionarios" element={<ProtectedRoute><Layout><Employees /></Layout></ProtectedRoute>} />
          <Route path="/sobre" element={<ProtectedRoute><Layout><About /></Layout></ProtectedRoute>} />
        </Routes>
        <Toaster position="top-right" />
      </Router>
    </AuthProvider>
  );
}
