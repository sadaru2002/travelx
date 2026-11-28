import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout.js';
import { ProtectedRoute } from './ProtectedRoute.js';
import { Home } from '../pages/Home.js';
import { TourDetail } from '../pages/TourDetail.js';
import { Dashboard } from '../pages/Dashboard.js';
import { Notifications } from '../pages/Notifications.js';
import { AuthPage } from '../pages/AuthPage.js';
import { About } from '../pages/About.js';
import { NotFound } from '../pages/NotFound.js';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/tours/:id" element={<TourDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />

        {/* Protected Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* 404 Catch-All */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

