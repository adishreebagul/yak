import React, { useEffect } from 'react';
import './index.css';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Home from './pages/Home';
import Settings from './pages/Settings';
import EditGroup from './pages/EditGroup';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authstore';

const App = () => {
  const authUser = useAuthStore((state) => state.authUser);
  const init = useAuthStore((state) => state.init);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    init();
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        Loading...
      </div>
    );
  }

  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route
          path="/"
          element={!authUser ? <Signup /> : <Navigate to="/home" />}
        />
        <Route
          path="/signup"
          element={!authUser ? <Signup /> : <Navigate to="/home" />}
        />
        <Route
          path="/login"
          element={!authUser ? <Login /> : <Navigate to="/home" />}
        />
        <Route
          path="/home"
          element={authUser ? <Home /> : <Navigate to="/" />}
        />
        <Route
          path="/settings"
          element={authUser ? <Settings /> : <Navigate to="/" />}
        />
        <Route
          path="/edit"
          element={authUser ? <EditGroup /> : <Navigate to="/" />}
        />
      </Routes>
    </Router>
  );
};

export default App;
