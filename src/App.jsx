import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';
import PlanDetails from './pages/PlanDetails';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MyItineraries from './pages/MyItineraries';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes — accessible without login */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected routes — require authentication */}
        <Route path="/" element={
          <ProtectedRoute><Home /></ProtectedRoute>
        } />
        <Route path="/results" element={
          <ProtectedRoute><Results /></ProtectedRoute>
        } />
        <Route path="/plan-details" element={
          <ProtectedRoute><PlanDetails /></ProtectedRoute>
        } />
        <Route path="/my-itineraries" element={
          <ProtectedRoute><MyItineraries /></ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
