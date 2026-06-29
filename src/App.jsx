import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import BibleReader from './pages/BibleReader';
import Stories from './pages/Stories';
import MapExplorer from './pages/MapExplorer';
import Storybook from './pages/Storybook';
import ExtendedLibrary from './pages/ExtendedLibrary';
import Devotional from './pages/Devotional';

function App() {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedProfile = localStorage.getItem('canon_context_profile');
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
    
    // Theme preference
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
    
    setLoading(false);
  }, []);

  const saveProfile = (profile) => {
    localStorage.setItem('canon_context_profile', JSON.stringify(profile));
    setUserProfile(profile);
  };

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen transition-colors duration-300 bg-parchment dark:bg-midnight text-charcoal dark:text-soft-white">
        <Routes>
          <Route 
            path="/onboarding" 
            element={
              userProfile ? <Navigate to="/home" /> : <Onboarding onComplete={saveProfile} />
            } 
          />
          <Route 
            path="/home" 
            element={
              userProfile ? <Home profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/reader" 
            element={
              userProfile ? <BibleReader profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/stories" 
            element={
              userProfile ? <Stories profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/map" 
            element={
              userProfile ? <MapExplorer profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/storybook" 
            element={
              userProfile ? <Storybook profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} setProfile={saveProfile} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/library" 
            element={
              userProfile ? <ExtendedLibrary profile={userProfile} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/devotional" 
            element={
              userProfile ? <Devotional profile={userProfile} /> : <Navigate to="/onboarding" />
            } 
          />
          <Route 
            path="/" 
            element={<Navigate to={userProfile ? "/home" : "/onboarding"} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
