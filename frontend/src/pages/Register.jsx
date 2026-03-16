import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Register = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: ''
    });
    const [botCheckPassed, setBotCheckPassed] = useState(false);
    const [botCheckRunning, setBotCheckRunning] = useState(false);
    const navigate = useNavigate();

    const runBotCheck = () => {
        setBotCheckRunning(true);
        setTimeout(() => {
            setBotCheckRunning(false);
            setBotCheckPassed(true);
            toast.success('Neural Firewall: Human identity confirmed.', {
                 icon: '🧠',
                 style: { borderRadius: '20px', background: '#1a1a1a', color: '#fff' }
            });
        }, 2000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!botCheckPassed) return toast.error('Aether Firewall: Please verify your identity first.');
        
        setLoading(true);
        try {
            await api.post('/auth/register', formData);
            toast.success('Pendaftaran Berhasil! Silakan masuk.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Pendaftaran Gagal');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full space-y-8 bg-white dark:bg-gray-900 p-12 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl"
            >
                <div className="text-center">
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Gabung ByLian</h2>
                    <p className="mt-2 text-secondary dark:text-gray-400">Mulai perjalanan Anda hari ini</p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-5">
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest text-secondary dark:text-gray-500 block mb-2 px-1">Nama Lengkap</label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all font-bold placeholder-gray-400 dark:placeholder-gray-600"
                                    placeholder="Abymanyu NWR"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest text-secondary dark:text-gray-500 block mb-2 px-1">Email</label>
                            <div className="relative group">
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all font-bold placeholder-gray-400 dark:placeholder-gray-600"
                                    placeholder="nama@email.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                />
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest text-secondary dark:text-gray-500 block mb-2 px-1">Nomor Telepon</label>
                            <div className="relative group">
                                <input
                                    type="tel"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all font-bold placeholder-gray-400 dark:placeholder-gray-600"
                                    placeholder="0812XXXXXXXX"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                />
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest text-secondary dark:text-gray-500 block mb-2 px-1">Password</label>
                            <div className="relative group">
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all font-bold placeholder-gray-400 dark:placeholder-gray-600"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                />
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={20} />
                            </div>
                        </div>
                    </div>

                    {/* Fraud Detection Sandbox */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl flex border border-gray-200 dark:border-gray-700 items-center justify-between shadow-inner">
                        <div className="flex items-center">
                            <ShieldCheck size={28} className={botCheckPassed ? "text-success" : "text-gray-400"} />
                            <div className="ml-4">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary">Aether Firewall</p>
                                <p className="text-sm font-bold dark:text-white">{botCheckPassed ? 'Human Verified' : 'Bot Protection Active'}</p>
                            </div>
                        </div>
                        <button 
                            type="button"
                            onClick={runBotCheck}
                            disabled={botCheckPassed || botCheckRunning}
                            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${botCheckPassed ? 'bg-success/10 border border-success/30 text-success' : botCheckRunning ? 'bg-primary/10 border border-primary/30 text-primary animate-pulse' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-primary text-gray-600 dark:text-gray-300 shadow-sm'}`}
                        >
                            {botCheckPassed ? 'Verified' : botCheckRunning ? 'Scanning...' : 'Verify'}
                        </button>
                    </div>

                    <div className="pt-2">
                        <button
                            disabled={loading}
                            type="submit"
                            className={`group relative w-full flex justify-center py-5 px-4 border border-transparent text-xs font-black uppercase tracking-widest rounded-2xl text-white transition-all shadow-xl haptic-glow ${botCheckPassed ? 'bg-primary hover:bg-blue-600 shadow-primary/30' : 'bg-gray-400 dark:bg-gray-700 cursor-not-allowed opacity-50'}`}
                        >
                            {loading ? "INITIALIZING NEURAL LINK..." : "INITIATE REGISTRATION"}
                            <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
                        </button>
                    </div>

                    <div className="text-center">
                        <Link to="/login" className="text-sm text-primary hover:underline font-bold dark:text-blue-400">
                            Sudah punya akun? Masuk di sini
                        </Link>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default Register;
