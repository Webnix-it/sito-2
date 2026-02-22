
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Problem from './components/Problem';
import Solution from './components/Solution';
import About from './components/About';
import Services from './components/Services';
import QuizSection from './components/QuizSection';
import Reviews from './components/Reviews';
import Footer from './components/Footer';
import ContactModal from './components/ContactModal';
import QuizModal from './components/QuizModal';
import CoachingAgreementModal from './components/CoachingAgreementModal';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

const MainSite: React.FC<{ config: any }> = ({ config }) => {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isAgreementOpen, setIsAgreementOpen] = useState(false);

  const openContact = () => {
    setIsAgreementOpen(false);
    setIsContactOpen(true);
  };
  const closeContact = () => setIsContactOpen(false);

  const openQuiz = () => setIsQuizOpen(true);
  const closeQuiz = () => setIsQuizOpen(false);

  const openAgreement = () => setIsAgreementOpen(true);
  const closeAgreement = () => setIsAgreementOpen(false);

  const handleQuizFinish = () => {
    setIsQuizOpen(false);
    openContact();
  };

  return (
    <div className="min-h-screen">
      <Navbar onOpenForm={openContact} onOpenAgreement={openAgreement} />
      
      <main>
        <Hero onOpenForm={openContact} />
        
        <div className="space-y-0">
          <Problem videoId={config?.youtubeVideoId} />
          <Solution />
          <QuizSection onStartQuiz={openQuiz} title={config?.quizTitle} />
          <Reviews reviews={config?.reviews} />
          <About />
          <Services onOpenForm={openContact} />
        </div>

        <section className="py-24 bg-coral text-white text-center px-6">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Pronta a scrivere un nuovo copione?</h2>
          <p className="text-lg opacity-90 mb-10 max-w-2xl mx-auto">
            Non devi farlo da sola. La prima chiacchierata è senza impegno, per capire se posso aiutarti.
          </p>
          <button 
            onClick={openContact}
            className="bg-white text-coral hover:bg-slate-50 px-10 py-5 rounded-full text-xl font-bold shadow-2xl shadow-black/10 transform hover:scale-105 active:scale-95 transition-all"
          >
            👉 Compila il modulo ora – Ti contatto io
          </button>
          <div className="mt-6 text-sm opacity-80">
            ⏱️ Tempo richiesto: 2 minuti. Risultato: chiarezza.
          </div>
        </section>
      </main>

      <Footer />

      <ContactModal isOpen={isContactOpen} onClose={closeContact} />
      <QuizModal 
        isOpen={isQuizOpen} 
        onClose={closeQuiz} 
        onFinish={handleQuizFinish} 
        quizData={config ? { ...config.quizzes?.[0], results: config.results } : null} 
      />
      <CoachingAgreementModal 
        isOpen={isAgreementOpen} 
        onClose={closeAgreement} 
        onOpenContact={openContact} 
      />
      
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button 
          onClick={openQuiz}
          className="w-16 h-16 bg-coral text-white rounded-full shadow-2xl flex items-center justify-center text-2xl animate-bounce"
          title="Fai il Quiz"
        >
          <i className="fa-solid fa-clipboard-question"></i>
        </button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    const fetchConfig = async (retries = 3) => {
      try {
        const res = await fetch('/api/config');
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setConfig(data);
        
        // Inject Theme Colors
        if (data.theme) {
          const root = document.documentElement;
          root.style.setProperty('--color-primary', data.theme.primary);
          root.style.setProperty('--color-primary-dark', data.theme.primaryDark);
          root.style.setProperty('--color-secondary', data.theme.secondary);
          root.style.setProperty('--color-background', data.theme.background);
          root.style.setProperty('--color-text', data.theme.text);
        }

        // Inject Facebook Pixel if present
        if (data.facebookPixelId) {
          const script = document.createElement('script');
          script.innerHTML = `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${data.facebookPixelId}');
            fbq('track', 'PageView');
          `;
          document.head.appendChild(script);
        }
      } catch (err) {
        console.error('Failed to fetch config:', err);
        if (retries > 0) {
          setTimeout(() => fetchConfig(retries - 1), 1000);
        }
      }
    };

    fetchConfig();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainSite config={config} />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
