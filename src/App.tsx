import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthLayout } from '@/layouts/AuthLayout'
import { Navbar } from '@/components/navigation/Navbar'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import LandingPage from '@/pages/public/LandingPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import HomePage from '@/pages/dashboard/HomePage'
import MatchesPage from '@/pages/matches/MatchesPage'
import InterestsPage from '@/pages/interests/InterestsPage'
import ChatsPage from '@/pages/chats/ChatsPage'
import MyProfilePage from '@/pages/profile/MyProfilePage'
import CreateProfilePage from '@/pages/profiles/CreateProfilePage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

const router = createBrowserRouter([
  { path: '/', element: <><Navbar /><LandingPage /></> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/dashboard', element: <HomePage /> },
          { path: '/matches', element: <MatchesPage /> },
          { path: '/interests', element: <InterestsPage /> },
          { path: '/chats', element: <ChatsPage /> },
          { path: '/profile', element: <MyProfilePage /> },
          { path: '/create-profile', element: <CreateProfilePage /> },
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
        <RouterProvider router={router} />
      </QueryClientProvider>
    </HelmetProvider>
  )
}
