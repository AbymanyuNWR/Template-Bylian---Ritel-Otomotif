import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, MapPin, User, LogIn, Menu, X, Globe, Sun, Moon, Coins, Zap } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { t, i18n } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const { currency, setCurrency } = useCurrency();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <nav className="bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center group">
                            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center mr-3 group-hover:rotate-12 transition-transform">
                                <Zap size={20} className="text-white" />
                            </div>
                            <span className="text-2xl font-black text-gray-900 dark:text-white italic tracking-tighter uppercase group-hover:text-primary transition-colors">ByLian</span>
                        </Link>
                        <div className="hidden md:ml-12 md:flex md:space-x-10">
                            <Link to="/cars" className="text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white flex items-center transition-all group">
                                <Car size={16} className="mr-2 group-hover:-translate-y-1 transition-transform" /> {t('common.cars')}
                            </Link>
                            <Link to="/branches" className="text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-white flex items-center transition-all group">
                                <MapPin size={16} className="mr-2 group-hover:scale-110 transition-transform" /> {t('common.branches')}
                            </Link>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center space-x-6">
                        <button 
                            onClick={toggleTheme}
                            className="p-3 rounded-2xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all border border-transparent hover:border-gray-100 dark:hover:border-gray-700"
                        >
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>

                        {/* Currency Switcher */}
                        <div className="flex items-center space-x-2 bg-gray-50 dark:bg-white/5 px-4 py-2 rounded-2xl border border-gray-100 dark:border-white/10 group hover:border-primary/50 transition-colors cursor-pointer">
                            <Coins size={14} className="text-primary group-hover:scale-110 transition-transform" />
                            <select 
                                onChange={(e) => setCurrency(e.target.value)}
                                className="text-[10px] font-black outline-none bg-transparent dark:text-white uppercase tracking-widest cursor-pointer appearance-none"
                                value={currency}
                            >
                                <option value="IDR" className="dark:bg-gray-900">IDR</option>
                                <option value="USD" className="dark:bg-gray-900">USD</option>
                                <option value="EUR" className="dark:bg-gray-900">EUR</option>
                                <option value="SGD" className="dark:bg-gray-900">SGD</option>
                            </select>
                        </div>

                        {/* Universal i18n Pro Switcher */}
                        <div className="flex items-center space-x-2 bg-gray-50 dark:bg-white/5 px-4 py-2 rounded-2xl border border-gray-100 dark:border-white/10 group hover:border-primary/50 transition-colors cursor-pointer">
                            <Globe size={14} className="text-primary group-hover:rotate-12 transition-transform" />
                            <select 
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="text-[10px] font-black outline-none bg-transparent dark:text-white uppercase tracking-widest cursor-pointer appearance-none"
                                value={i18n.language}
                            >
                                <option value="id" className="dark:bg-gray-900">Bahasa</option>
                                <option value="en" className="dark:bg-gray-900">English</option>
                            </select>
                        </div>

                        <Link to="/login" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white hover:text-primary transition-all">
                            {t('common.login')}
                        </Link>
                        <Link to="/register" className="bg-primary text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20">
                            {t('common.register')}
                        </Link>
                    </div>
                    
                    <div className="flex items-center md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-900 dark:text-white p-2">
                            {isOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 overflow-hidden"
                    >
                        <div className="px-6 py-10 space-y-6">
                            <Link to="/cars" className="block text-2xl font-black italic uppercase tracking-tighter dark:text-white" onClick={() => setIsOpen(false)}>Fleet</Link>
                            <Link to="/branches" className="block text-2xl font-black italic uppercase tracking-tighter dark:text-white" onClick={() => setIsOpen(false)}>Branches</Link>
                            <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col space-y-4">
                                <Link to="/login" className="text-sm font-black uppercase tracking-widest dark:text-white" onClick={() => setIsOpen(false)}>Login</Link>
                                <Link to="/register" className="bg-primary text-white py-4 rounded-2xl text-center font-black uppercase tracking-widest" onClick={() => setIsOpen(false)}>Get Started</Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
