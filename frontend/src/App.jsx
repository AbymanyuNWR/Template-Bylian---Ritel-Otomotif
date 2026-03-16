import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import VoiceAssistant from './components/VoiceAssistant';
import SocialProof from './components/SocialProof';
import Home from './pages/Home';
import Cars from './pages/Cars';
import Branches from './pages/Branches';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Booking from './pages/Booking';
import AdminDashboard from './pages/AdminDashboard';
import FleetManagement from './pages/FleetManagement';
import './index.css';

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/cars" element={<PageTransition><Cars /></PageTransition>} />
        <Route path="/branches" element={<PageTransition><Branches /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
        <Route path="/booking/:id" element={<PageTransition><Booking /></PageTransition>} />
        <Route path="/admin/*" element={<PageTransition><AdminDashboard /></PageTransition>} />
        <Route path="/fleet" element={<PageTransition><FleetManagement /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
    exit={{ opacity: 0, scale: 1.02, filter: 'blur(10px)' }}
    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    className="w-full h-full origin-top"
  >
    {children}
  </motion.div>
);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="flex flex-col min-h-screen bg-white text-gray-900 font-inter dark:bg-gray-950 transition-colors duration-300">
          <Navbar />
          <main className="flex-grow overflow-hidden">
            <AnimatedRoutes />
          </main>
          <Footer />
          
          <div className="fixed bottom-8 left-8 z-[999]">
            <Chatbot />
          </div>
          
          <div className="fixed bottom-8 right-8 z-[999]">
            <VoiceAssistant />
          </div>
          
          {/* Social Proof - Left Side */}
          <div className="fixed left-0 top-1/2 -translate-y-1/2 z-[100] hidden lg:block">
            <SocialProof />
          </div>
          
          <Toaster position="top-center" />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
