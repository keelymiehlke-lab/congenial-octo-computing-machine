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
import Studies from './pages/Studies';
import Traditions from './pages/Traditions';
import TraditionsCanons from './pages/TraditionsCanons';
import TraditionsHistorical from './pages/TraditionsHistorical';
import TitlePage from './components/TitlePage';

const TITLE_PAGE_PREF_KEY = 'living_scroll_show_title';

function App() {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showTitle, setShowTitle] = useState(false);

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

    // Title page: show on first visit, then check preference
    const titleSeen = localStorage.getItem('living_scroll_title_seen');
    const showTitlePref = localStorage.getItem(TITLE_PAGE_PREF_KEY);
    if (!titleSeen) {
      setShowTitle(true);
    } else if (showTitlePref !== 'false') {
      setShowTitle(true);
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

  const handleTitleEnter = () => {
    setShowTitle(false);
    // Navigate is handled by the router below
  };

  if (loading) return null;

  // Show the title page before anything else
  if (showTitle) {
    return <TitlePage onEnter={handleTitleEnter} />;
  }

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
              <BibleReader profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} />
            } 
          />
          <Route 
            path="/stories" 
            element={
              <Stories profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} />
            } 
          />
          <Route 
            path="/map" 
            element={
              <MapExplorer profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} />
            } 
          />
          <Route 
            path="/storybook" 
            element={
              <Storybook profile={userProfile} toggleTheme={toggleTheme} isDarkMode={isDarkMode} setProfile={saveProfile} />
            } 
          />
          <Route 
            path="/library" 
            element={
              <ExtendedLibrary profile={userProfile} />
            } 
          />
          <Route 
            path="/devotional" 
            element={
              <Devotional profile={userProfile} />
            } 
          />
          <Route 
            path="/studies" 
            element={
              <Studies profile={userProfile} />
            } 
          />
          <Route 
            path="/traditions" 
            element={
              <Traditions profile={userProfile} />
            } 
          />
          <Route 
            path="/traditions/canons" 
            element={
              <TraditionsCanons profile={userProfile} />
            } 
          />
          <Route 
            path="/traditions/historical" 
            element={
              <TraditionsHistorical profile={userProfile} />
            } 
          />
          <Route 
            path="/" 
            element={<Navigate to="/reader" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;