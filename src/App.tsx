import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '@/components/ui/Toast'
import { AuthLayout } from '@/layouts/AuthLayout'
import { PartnerLayout } from '@/layouts/PartnerLayout'
import { Navbar } from '@/components/navigation/Navbar'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { PartnerProtectedRoute } from '@/components/common/PartnerProtectedRoute'
import LandingPage from '@/pages/public/LandingPage'
import PrivacyPolicyPage from '@/pages/public/PrivacyPolicyPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import HomePage from '@/pages/dashboard/HomePage'
import MatchesPage from '@/pages/matches/MatchesPage'
import InterestsPage from '@/pages/interests/InterestsPage'
import ChatsPage from '@/pages/chats/ChatsPage'
import MyProfilePage from '@/pages/profile/MyProfilePage'
import CreateProfilePage from '@/pages/profiles/CreateProfilePage'
import AdminPage from '@/pages/admin/AdminPage'
import ProfileDetailPage from '@/pages/profiles/ProfileDetailPage'
import PartnerLoginPage from '@/pages/partner/PartnerLoginPage'
import PartnerRegisterPage from '@/pages/partner/PartnerRegisterPage'
import PartnerForgotPasswordPage from '@/pages/partner/PartnerForgotPasswordPage'
import PartnerDashboardPage from '@/pages/partner/PartnerDashboardPage'
import PartnerProfilesPage from '@/pages/partner/PartnerProfilesPage'
import PartnerProfileWizardPage from '@/pages/partner/PartnerProfileWizardPage'
import PartnerInterestsPage from '@/pages/partner/PartnerInterestsPage'
import PartnerBusinessPage from '@/pages/partner/PartnerBusinessPage'
import PartnerSettingsPage from '@/pages/partner/PartnerSettingsPage'
import BusinessDirectoryPage from '@/pages/businesses/BusinessDirectoryPage'
import BusinessDiscoveryPage from '@/pages/businesses/BusinessDiscoveryPage'
import BusinessProfilesPage from '@/pages/businesses/BusinessProfilesPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

const router = createBrowserRouter([
  { path: '/', element: <><Navbar /><LandingPage /></> },
  { path: '/privacy-policy', element: <><Navbar /><PrivacyPolicyPage /></> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/businesses', element: <><Navbar /><BusinessDirectoryPage /></> },
  { path: '/businesses/:businessId', element: <><Navbar /><BusinessDiscoveryPage /></> },
  { path: '/partner/login', element: <PartnerLoginPage /> },
  { path: '/partner/register', element: <PartnerRegisterPage /> },
  { path: '/partner/forgot-password', element: <PartnerForgotPasswordPage /> },
  {
    path: '/partner',
    element: <PartnerProtectedRoute />,
    children: [
      {
        element: <PartnerLayout />,
        children: [
          { path: 'dashboard', element: <PartnerDashboardPage /> },
          { path: 'profiles', element: <PartnerProfilesPage /> },
          { path: 'profiles/new', element: <PartnerProfileWizardPage /> },
          { path: 'profiles/:id/edit', element: <PartnerProfileWizardPage /> },
          { path: 'interests', element: <PartnerInterestsPage /> },
          { path: 'business', element: <PartnerBusinessPage /> },
          { path: 'subscription', element: <Navigate to="/partner/dashboard" replace /> },
          { path: 'settings', element: <PartnerSettingsPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/dashboard', element: <HomePage /> },
          { path: '/businesses/:businessId/profiles', element: <BusinessProfilesPage /> },
          { path: '/matches', element: <MatchesPage /> },
          { path: '/interests', element: <InterestsPage /> },
          { path: '/chats', element: <ChatsPage /> },
          { path: '/profile', element: <MyProfilePage /> },
          { path: '/profiles/:id', element: <ProfileDetailPage /> },
          { path: '/create-profile', element: <CreateProfilePage /> },
          { path: '/admin', element: <AdminPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}
