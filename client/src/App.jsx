import { Routes, Route } from "react-router-dom";
import AuroraBackground from "./components/AuroraBackground";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ResumeList from "./pages/ResumeList";
import ResumeBuilder from "./pages/ResumeBuilder";
import ResumeChecker from "./pages/ResumeChecker";
import PlacementTracker from "./pages/PlacementTracker";
import StudyMaterial from "./pages/StudyMaterial";
import AdminCompanies from "./pages/AdminCompanies";
import AdminDrives from "./pages/AdminDrives";
import AdminStudyMaterial from "./pages/AdminStudyMaterial";
import AdminAnalytics from "./pages/AdminAnalytics";
import QuizList from "./pages/QuizList";
import QuizTake from "./pages/QuizTake";
import Feedback from "./pages/Feedback";
import AdminQuizzes from "./pages/AdminQuizzes";
import Chatbot from "./pages/Chatbot";
import FloatingChatButton from "./components/FloatingChatButton";

export default function App() {
  return (
    <div className="page">
      <AuroraBackground />
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resumes"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <ResumeList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resumes/:id"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <ResumeBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume-checker"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <ResumeChecker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/placement-tracker"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <PlacementTracker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-material"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <StudyMaterial />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/companies"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminCompanies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/drives"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminDrives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/study-material"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminStudyMaterial />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <QuizList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes/:id"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <QuizTake />
            </ProtectedRoute>
          }
        />
        <Route
          path="/feedback"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <Feedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes"
          element={
            <ProtectedRoute requireRole="ADMIN">
              <AdminQuizzes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute requireRole="STUDENT">
              <Chatbot />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Landing />} />
      </Routes>
      <FloatingChatButton />
    </div>
  );
}
