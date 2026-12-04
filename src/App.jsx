
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

import UserHome from "./pages/UserHome";
import RaiseComplaint from "./pages/RaiseComplaint";
import MyComplaints from "./pages/MyComplaints";
import RatingFeedback from "./pages/RatingFeedback";
import WasteAwareness from "./pages/WasteAwareness";
import Profile from "./pages/Profile";

import AdminDashboard from "./pages/admin/admindb";
import StaffDashboard from "./pages/staff/staffdb";

// Protected Route
function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* People Dashboard */}
      <Route
        path="/user/home"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <UserHome />
          </ProtectedRoute>
        }
      />

      <Route
        path="/raise-complaint"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <RaiseComplaint />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-complaints"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <MyComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/rating-feedback"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <RatingFeedback />
          </ProtectedRoute>
        }
      />

      <Route
        path="/waste-awareness"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <WasteAwareness />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={["people"]}>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Staff Dashboard */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={["staff"]}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin/home"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Unknown Routes */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
