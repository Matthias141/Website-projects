import { Component, lazy, Suspense, useEffect, useState } from 'react';
import Loader from './ui/Loader.jsx';
import UIOverlay from './ui/UIOverlay.jsx';
import { useAmbientAudio } from './hooks/useAmbientAudio.js';

const Scene = lazy(() => import('./Scene.jsx'));

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sceneInView, setSceneInView] = useState(false);
  const [sceneRequested, setSceneRequested] = useState(false);
  const { soundOn, toggleSound, setModulation } = useAmbientAudio();

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setSceneInView(true);
      return;
    }

    const threshold = 0.1;
    const observer = new IntersectionObserver(([entry]) => {
      setSceneInView(entry.isIntersecting && entry.intersectionRatio >= threshold);
    }, { threshold });
    observer.observe(document.getElementById('root'));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!sceneInView || sceneRequested) return;

    const start = () => setSceneRequested(true);
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 250 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 32);
    return () => window.clearTimeout(id);
  }, [sceneInView, sceneRequested]);

  return (
    <>
      <a href="#portfolio-navigation" className="skip-link">Skip to navigation</a>
      <p className="sr-only">
        This page features an interactive 3D sculpture in the background. It
        is decorative — services and case studies are available in the
        reading section below.
      </p>

      <Loader />
      <a className="reading-link" href="#profile">Services &amp; case studies ↓</a>

      {sceneRequested && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene active={sceneInView} darkMode={darkMode} setModulation={setModulation} />
          </Suspense>
        </SceneBoundary>
      )}

      <UIOverlay
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((v) => !v)}
        soundOn={soundOn}
        onToggleSound={toggleSound}
      />
    </>
  );
}
