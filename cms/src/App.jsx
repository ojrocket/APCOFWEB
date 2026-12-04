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
import UserLogin from './pages/UserLogin';
import UserLibrary from './pages/UserLibrary';
import UserContentPage from './pages/UserContentPage';
import Home from './pages/Home';
import UserRequestAccess from './pages/UserRequestAccess';
import UserPasswordReset from './pages/UserPasswordReset';
import StudentAccessManager from './pages/StudentAccessManager';
import BorrowRequestsManager from './pages/BorrowRequestsManager';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/user/login" element={<UserLogin />} />
          <Route path="/user/request-access" element={<UserRequestAccess />} />
          <Route path="/user/reset-password" element={<UserPasswordReset />} />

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
            <Route path="student-access" element={<StudentAccessManager />} />
            <Route path="borrow-requests" element={<BorrowRequestsManager />} />
          </Route>

          <Route path="/student/library" element={<UserLibrary />} />
          <Route path="/user/library" element={<Navigate to="/student/library" replace />} />
          <Route path="/user/events" element={<UserContentPage type="events" />} />
          <Route path="/user/district-offices" element={<UserContentPage type="offices" />} />
          <Route path="/user/acts" element={<UserContentPage type="acts" />} />
          <Route path="/user/pages" element={<UserContentPage type="pages" />} />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
