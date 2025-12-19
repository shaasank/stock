
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Research from './pages/Research';
import SuggestionEngine from './pages/SuggestionEngine';
import Navbar from './components/Navbar';
import './styles/index.css';
import './styles/animations.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/research" element={<Research />} />
            <Route path="/suggestions" element={<SuggestionEngine />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
