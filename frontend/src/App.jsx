import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RequireRole from './components/RequireRole.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ProblemList from './pages/ProblemList.jsx'
import ProblemDetail from './pages/ProblemDetail.jsx'
import Submissions from './pages/Submissions.jsx'
import DoubtBoard from './pages/DoubtBoard.jsx'
import AskDoubt from './pages/AskDoubt.jsx'
import DoubtDetail from './pages/DoubtDetail.jsx'
import ReviewQueue from './pages/ReviewQueue.jsx'
import Analytics from './pages/Analytics.jsx'
import Plagiarism from './pages/Plagiarism.jsx'
import Notifications from './pages/Notifications.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ProblemList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/problems/:id"
        element={
          <ProtectedRoute>
            <ProblemDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/submissions"
        element={
          <ProtectedRoute>
            <Submissions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doubts"
        element={
          <ProtectedRoute>
            <DoubtBoard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doubts/new"
        element={
          <ProtectedRoute>
            <AskDoubt />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doubts/:id"
        element={
          <ProtectedRoute>
            <DoubtDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews"
        element={
          <RequireRole role="teacher">
            <ReviewQueue />
          </RequireRole>
        }
      />
      <Route
        path="/analytics"
        element={
          <RequireRole role="teacher">
            <Analytics />
          </RequireRole>
        }
      />
      <Route
        path="/plagiarism"
        element={
          <RequireRole role="teacher">
            <Plagiarism />
          </RequireRole>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
