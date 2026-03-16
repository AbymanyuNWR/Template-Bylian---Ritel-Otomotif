import { ArrowRight, ChevronRight, Shield, Clock, MapPin, CloudSun, Zap, Sparkles, Car } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import Civic3DHero from '../components/Civic3DHero';
import CinematicIntro from '../components/CinematicIntro';
import api from '../services/api';
import toast from 'react-hot-toast';

const Home = () => {
    const { t } = useTranslation();
    const [showIntro, setShowIntro] = useState(false);
    const [aura, setAura] = useState('blue');

    const auraStyles = {
        blue: 'from-blue-500/20 via-transparent to-indigo-500/10',
        purple: 'from-purple-500/20 via-transparent to-fuchsia-500/10',
        emerald: 'from-emerald-500/20 via-transparent to-teal-500/10',
        rose: 'from-rose-500/20 via-transparent to-pink-500/10'
    };

    // Only show intro once per session
    useEffect(() => {
        if (sessionStorage.getItem('introSeen')) {
            setShowIntro(false);
        }
        
        // Simulate Neural Intent Mapping
        const intents = ['blue', 'purple', 'emerald', 'rose'];
        let idx = 0;
        const interval = setInterval(() => {
            idx = (idx + 1) % intents.length;
            setAura(intents[idx]);
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    const handleIntroEnd = () => {
        sessionStorage.setItem('introSeen', 'true');
        setShowIntro(false);
    };

    return (
        <>
            <AnimatePresence>
                {showIntro && <CinematicIntro onComplete={handleIntroEnd} />}
            </AnimatePresence>

            <motion.div 
                initial={showIntro ? { opacity: 0 } : { opacity: 1 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, delay: 0.5 }}
                className="overflow-hidden bg-white dark:bg-gray-950 transition-colors duration-300"
            >
                {/* Hero Section */}
                <section className="relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 flex items-center overflow-hidden">
                    {/* Background Aether Particles & Neural Aura */}
                    <div className={`absolute inset-0 bg-gradient-to-tr ${auraStyles[aura]} animate-pulse pointer-events-none transition-all duration-1000 blur-3xl`} />
                    <div className="absolute inset-0 aura-react opacity-10 pointer-events-none" />
                    
                    {/* Animated floating particles */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        {[...Array(20)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ 
                                    x: Math.random() * 100 + '%', 
                                    y: Math.random() * 100 + '%',
                                    opacity: 0 
                                }}
                                animate={{ 
                                    y: [null, '-100%'],
                                    opacity: [0, 0.6, 0]
                                }}
                                transition={{ 
                                    duration: Math.random() * 10 + 10, 
                                    repeat: Infinity, 
                                    ease: 'linear',
                                    delay: Math.random() * 5
                                }}
                                className="absolute w-1 h-1 bg-primary rounded-full"
                                style={{ left: `${Math.random() * 100}%` }}
                            />
                        ))}
                    </div>
                    
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-10 py-12 lg:py-24 relative min-h-[calc(100vh-80px)]">
                        {/* Left Side: Content */}
                        <motion.div 
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 1 }}
                            className="z-10"
                        >
                            {/* AI Predictive Recommendation floating card */}
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileHover={{ scale: 1.02, translateY: -5 }}
                                className="mb-10 w-fit bg-primary/10 backdrop-blur-3xl border border-primary/20 p-5 rounded-[2.5rem] flex items-center space-x-5 shadow-[0_30px_60px_rgba(59,130,246,0.2)] transition-all duration-1000"
                            >
                                <div className="p-4 rounded-2xl bg-primary/20 text-primary animate-pulse shadow-inner">
                                    <Sparkles size={24} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-black text-primary uppercase tracking-[0.2em] mb-1.5 flex items-center">
                                        Neural Intelligence <span className="ml-3 w-2 h-2 rounded-full bg-primary animate-ping" />
                                    </p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-tight italic">
                                        Next-Gen Selection: <span className="text-primary font-black">Civic RS 2026</span>
                                    </p>
                                </div>
                            </motion.div>

                            <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-gray-900 dark:text-white leading-[0.85] italic uppercase mb-8">
                                {t('hero.title').split(' ')[0]} <br/>
                                <span className="text-primary glow-text-primary drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                                    {t('hero.title').split(' ').slice(1).join(' ')}
                                </span>
                            </h1>
                            <p className="mt-8 text-xl text-gray-600 dark:text-gray-400 max-w-lg font-bold uppercase tracking-[0.1em] opacity-90 leading-relaxed">
                                {t('hero.subtitle')}
                            </p>
                            
                            <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center">
                                <Link to="/cars" className="w-full sm:w-auto bg-primary text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center hover:shadow-[0_20px_40px_rgba(37,99,235,0.4)] transition-all">
                                    {t('hero.cta')} <ChevronRight className="ml-2" />
                                </Link>
                                <Link to="/branches" className="w-full sm:w-auto bg-gray-100 dark:bg-white/5 backdrop-blur-md text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center">
                                    Lihat Cabang
                                </Link>
                            </div>
                            
                            {/* Live Weather Integration */}
                            <div className="mt-12">
                                <LiveWeatherWidget />
                            </div>

                            {/* Trust Badges */}
                            <div className="mt-10 flex flex-wrap gap-4">
                                <div className="flex items-center space-x-2 bg-gray-100 dark:bg-white/5 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 shadow-sm">
                                    <Shield size={16} className="text-success" />
                                    <span className="text-[10px] font-black uppercase text-gray-600 dark:text-gray-300">Asuransi Penuh</span>
                                </div>
                                <div className="flex items-center space-x-2 bg-gray-100 dark:bg-white/5 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 shadow-sm">
                                    <Clock size={16} className="text-primary" />
                                    <span className="text-[10px] font-black uppercase text-gray-600 dark:text-gray-300">Layanan 24/7</span>
                                </div>
                                <div className="flex items-center space-x-2 bg-gray-100 dark:bg-white/5 px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 shadow-sm">
                                    <MapPin size={16} className="text-warning" />
                                    <span className="text-[10px] font-black uppercase text-gray-600 dark:text-gray-300">10+ Lokasi</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Side: 3D Interactive Model */}
                        <div className="relative h-[500px] lg:h-[700px] w-full flex items-center justify-center">
                            <div className="absolute inset-0 bg-primary/5 rounded-full blur-[120px] scale-75" />
                            <Civic3DHero />
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-24 bg-white dark:bg-gray-950">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <motion.h2 
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="text-4xl lg:text-5xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic mb-6"
                        >
                            The ByLian Advantage
                        </motion.h2>
                        <p className="text-lg text-secondary dark:text-gray-400 max-w-2xl mx-auto mb-16">
                            Pengalaman menyewa mobil premium dengan teknologi tercanggih dan layanan terbaik.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { icon: Shield, title: 'Eksklusif & Aman', desc: 'Setiap armada kami melalui inspeksi AI 50 titik dan diasuransikan penuh.', color: 'primary' },
                                { icon: Clock, title: 'Layanan 24/7 VIP', desc: 'Tim concierge kami tersedia 24 jam untuk memastikan perjalanan Anda lancar.', color: 'success' },
                                { icon: MapPin, title: 'Akses Global', desc: 'Nikmati kemudahan pengambilan di lebih dari 10 lokasi premium di seluruh dunia.', color: 'warning' }
                            ].map((feature, i) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.2 }}
                                    className="p-8 bg-gray-50 dark:bg-white/5 rounded-[3rem] border border-gray-100 dark:border-white/10 transition-all hover:bg-white dark:hover:bg-white/10 hover:shadow-[0_40px_100px_rgba(0,0,0,0.05)] group"
                                >
                                    <div className={`bg-${feature.color}/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-${feature.color} mb-6 group-hover:scale-110 transition-transform`}>
                                        <feature.icon size={32} />
                                    </div>
                                    <h3 className="text-xl font-black mb-4 dark:text-white uppercase tracking-tighter">{feature.title}</h3>
                                    <p className="text-secondary dark:text-gray-400 text-sm font-medium leading-relaxed">{feature.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Featured Cars Section */}
                <section className="py-24 bg-gray-50 dark:bg-gray-900">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">
                                    Armada <span className="text-primary">Premium</span>
                                </h2>
                                <p className="mt-2 text-secondary dark:text-gray-400">Pilihan mobil mewah terbaik untuk Anda</p>
                            </div>
                            <Link to="/cars" className="hidden md:flex items-center text-primary font-black uppercase tracking-widest text-sm hover:underline">
                                Lihat Semua <ArrowRight className="ml-2" size={16} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { name: 'Mercedes S-Class', type: 'Sedan', price: '2.500.000', image: 'https://images.unsplash.com/photo-1570165557501-0f7e3b0e50b3?w=500&q=80' },
                                { name: 'BMW M4 Competition', type: 'Coupe', price: '3.200.000', image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500&q=80' },
                                { name: 'Porsche 911 Turbo', type: 'Sports', price: '5.500.000', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&q=80' }
                            ].map((car, i) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group bg-white dark:bg-gray-800 rounded-[2.5rem] overflow-hidden shadow-lg hover:shadow-2xl transition-all"
                                >
                                    <div className="relative h-48 bg-gray-100 dark:bg-gray-700 overflow-hidden">
                                        <img 
                                            src={car.image} 
                                            alt={car.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                        <div className="absolute top-4 right-4 bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase">
                                            Available
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <p className="text-xs font-bold text-primary uppercase tracking-wider">{car.type}</p>
                                        <h3 className="text-xl font-black mt-1 dark:text-white italic tracking-tighter">{car.name}</h3>
                                        <div className="mt-4 flex justify-between items-center">
                                            <div>
                                                <span className="text-2xl font-black text-gray-900 dark:text-white">Rp {car.price}</span>
                                                <span className="text-xs text-secondary font-bold">/hari</span>
                                            </div>
                                            <Link 
                                                to="/cars" 
                                                className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                                            >
                                                Book
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Newsletter Section */}
                <section className="py-20 bg-gray-50 dark:bg-gray-900">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            className="bg-primary p-12 lg:p-20 rounded-[4rem] relative overflow-hidden text-center"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/50 to-blue-900 opacity-50 z-0"></div>
                            <div className="relative z-10 max-w-2xl mx-auto">
                                <h2 className="text-4xl lg:text-5xl font-black text-white italic uppercase tracking-tighter mb-6">Join the Aether Infinite</h2>
                                <p className="text-blue-100 mb-10 text-lg font-medium uppercase tracking-widest opacity-80">Be the first to know about elite fleet drops and global expansion.</p>
                                <NewsletterForm />
                            </div>
                        </motion.div>
                    </div>
                </section>
            </motion.div>
        </>
    );
};

const LiveWeatherWidget = () => {
    const { data: weather, isLoading, error } = useQuery({
        queryKey: ['weather', 'Jakarta'],
        queryFn: async () => {
            const res = await api.get('/weather/Jakarta');
            return res.data.data;
        },
        staleTime: 600000,
        retry: 1,
        refetchOnWindowFocus: false
    });

    if (isLoading) return <div className="h-20 w-56 bg-gray-100 dark:bg-white/5 rounded-[2rem] animate-pulse" />;
    
    if (error) {
        return (
            <div className="bg-white/60 dark:bg-white/5 backdrop-blur-3xl p-5 rounded-[2.5rem] border border-white/20 dark:border-white/10 shadow-xl flex items-center space-x-4 w-fit">
                <div className="bg-gray-500/20 p-4 rounded-2xl text-gray-500">
                    <CloudSun size={24} />
                </div>
                <div>
                    <div className="flex items-center space-x-2">
                        <span className="text-xl font-black text-gray-900 dark:text-white italic uppercase">Jakarta</span>
                    </div>
                    <p className="text-secondary dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">
                        <span className="text-gray-500 italic">Weather unavailable</span>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-2xl p-5 rounded-[2.5rem] border border-white/20 shadow-2xl flex items-center space-x-4 w-fit"
        >
            <div className="bg-primary/30 p-4 rounded-2xl text-primary shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                <CloudSun size={24} />
            </div>
            <div>
                <div className="flex items-center space-x-2">
                    <span className="text-xl font-black text-white italic uppercase tracking-tight">Jakarta</span>
                    <span className="bg-primary text-white text-xs font-black px-3 py-1 rounded-full shadow-lg">{weather?.temp}°C</span>
                </div>
                <p className="text-gray-300 text-[10px] font-black uppercase tracking-widest mt-1.5 opacity-80">
                    <span className="text-primary italic">Neural Forecast:</span> {weather?.suggestion}
                </p>
            </div>
        </motion.div>
    );
};

const NewsletterForm = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/newsletter/subscribe', { email });
            toast.success(res.data.message);
            setEmail('');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Gagal mendaftar');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 items-center">
            <input 
                type="email" 
                placeholder="YOUR EMAIL..." 
                required
                className="w-full px-8 py-4 rounded-3xl bg-white/10 border border-white/20 text-white placeholder-blue-200 outline-none focus:bg-white/20 transition-all font-black"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <button 
                type="submit" 
                disabled={loading}
                className="w-full sm:w-auto bg-white text-primary px-10 py-4 rounded-3xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl"
            >
                {loading ? 'SYNCING...' : 'INITIATE'}
            </button>
        </form>
    );
};

export default Home;
