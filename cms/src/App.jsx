import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PagesManager from './pages/PagesManager';
import SchemesManager from './pages/SchemesManager';
import ActsManager from './pages/ActsManager';
import NotificationsManager from './pages/NotificationsManager';
import EventsManager from './pages/EventsManager';
import PublicationsManager from './pages/PublicationsManager';
import OrgStructureManager from './pages/OrgStructureManager';
import DistrictOfficesManager from './pages/DistrictOfficesManager';
import MediaLibrary from './pages/MediaLibrary';
import SiteSettings from './pages/SiteSettings';
import RedirectsManager from './pages/RedirectsManager';
import UsersManager from './pages/UsersManager';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/admin/login" element={<Login />} />

          {/* Protected Admin Shell Routes */}
          <Route path="/admin" element={<Layout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pages" element={<PagesManager />} />
            <Route path="schemes" element={<SchemesManager />} />
            <Route path="acts" element={<ActsManager />} />
            <Route path="notifications" element={<NotificationsManager />} />
            <Route path="events" element={<EventsManager />} />
            <Route path="publications" element={<PublicationsManager />} />
            <Route path="org-structure" element={<OrgStructureManager />} />
            <Route path="district-offices" element={<DistrictOfficesManager />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="settings" element={<SiteSettings />} />
            <Route path="redirects" element={<RedirectsManager />} />
            <Route path="users" element={<UsersManager />} />
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/admin/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
