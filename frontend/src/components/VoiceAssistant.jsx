import { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, X, Command, Navigation, Search, User as UserIcon, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const VoiceAssistant = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [showVisualizer, setShowVisualizer] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    const navigate = useNavigate();

    const SpeechRecognition = typeof window !== 'undefined' 
        ? (window.SpeechRecognition || window.webkitSpeechRecognition) 
        : null;
    
    const recognition = SpeechRecognition ? new SpeechRecognition() : null;

    // Configure recognition settings
    useEffect(() => {
        if (recognition) {
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'id-ID';
        }
    }, [recognition]);

    const handleResult = useCallback(async (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        setTranscript(command);
        setIsListening(false);
        
        // Command Logic
        if (command.includes('profil') || command.includes('saya')) {
            toast.success('Navigasi ke Profil...', {
                icon: <UserIcon size={20} className="text-primary" />
            });
            navigate('/profile');
        } else if (command.includes('nyalakan mesin') || command.includes('start engine')) {
            toast.promise(
                api.get('/bookings').then(async (res) => {
                    const active = res.data.data.find(b => b.status !== 'completed');
                    if(active) return api.put(`/iot/${active.carId._id || active.carId}/engine`, { action: 'on' });
                    throw new Error('No active rental');
                }),
                { loading: 'Initiating Aether Uplink...', success: 'Mesin menyala!', error: 'Tidak ada kendaraan aktif.' },
                { style: { borderRadius: '20px', background: '#0a0a0a', color: '#00f0ff', border: '1px solid #00f0ff' } }
            );
        } else if (command.includes('matikan mesin') || command.includes('stop engine')) {
            toast.promise(
                api.get('/bookings').then(async (res) => {
                    const active = res.data.data.find(b => b.status !== 'completed');
                    if(active) return api.put(`/iot/${active.carId._id || active.carId}/engine`, { action: 'off' });
                    throw new Error('No active rental');
                }),
                { loading: 'Initiating Aether Uplink...', success: 'Mesin dimatikan!', error: 'Tidak ada kendaraan aktif.' },
                { style: { borderRadius: '20px', background: '#0a0a0a', color: '#00f0ff', border: '1px solid #00f0ff' } }
            );
        } else if (command.includes('dinginkan kabin') || command.includes('nyalakan ac')) {
            toast.promise(
                api.get('/bookings').then(async (res) => {
                    const active = res.data.data.find(b => b.status !== 'completed');
                    if(active) return api.put(`/iot/${active.carId._id || active.carId}/climate`, { action: 'on', targetTemperature: 18 });
                    throw new Error('No active rental');
                }),
                { loading: 'Modulating Climate Control...', success: 'Suhu disetel ke 18°C', error: 'Tidak ada kendaraan aktif.' },
                { style: { borderRadius: '20px', background: '#0a0a0a', color: '#3b82f6', border: '1px solid #3b82f6' } }
            );
        } else if (command.includes('cabang') || command.includes('lokasi')) {
            toast.success('Membuka Cabang...', {
                icon: <Navigation size={20} className="text-primary" />
            });
            navigate('/branches');
        } else if (command.includes('cari') || command.includes('mobil')) {
            toast.success('Mencari Armada...', {
                icon: <Search size={20} className="text-primary" />
            });
            navigate('/cars');
        } else if (command.includes('beranda') || command.includes('home')) {
            navigate('/');
        } else {
            toast.error(`Perintah AI tidak valid: "${command}"`, { 
                icon: <Activity size={20} className="text-secondary" /> 
            });
        }
    }, [navigate]);

    useEffect(() => {
        if (!SpeechRecognition) {
            setIsSupported(false);
            return;
        }

        if (!recognition) return;

        recognition.onresult = handleResult;
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => {
            setIsListening(false);
            toast.error('Gagal mendengarkan. Silakan coba lagi.');
        };
    }, [handleResult, recognition, SpeechRecognition]);

    const toggleListening = () => {
        if (!recognition) {
            return toast.error('Browser Anda tidak mendukung Voice Assistant');
        }

        if (isListening) {
            recognition.stop();
        } else {
            setTranscript('');
            recognition.start();
            setIsListening(true);
            setShowVisualizer(true);
        }
    };

    // Don't render if not supported
    if (!isSupported) {
        return null;
    }

    return (
        <div className="relative">
            <AnimatePresence>
                {isListening && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="absolute bottom-20 right-0 lg:-right-4 w-64 bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl border border-primary/20 backdrop-blur-xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2">
                                <Command size={14} className="text-primary animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-secondary">ByLian AI Active</span>
                            </div>
                            <button onClick={() => setIsListening(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={14} />
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex justify-center space-x-1 h-8 items-end">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <motion.div 
                                        key={i}
                                        animate={{ height: [8, 24, 8] }}
                                        transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                                        className="w-1.5 bg-primary rounded-full"
                                    />
                                ))}
                            </div>
                            <p className="text-xs font-bold text-center dark:text-gray-300 italic">
                                {transcript || '"Sebutkan perintah Anda..."'}
                            </p>
                            <div className="grid grid-cols-1 gap-2 border-t border-gray-100 dark:border-gray-800 pt-4">
                                <p className="text-[8px] font-black text-secondary uppercase text-center mb-1">Kinect Voice Commands:</p>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    <span className="text-[9px] bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-md text-gray-500">"Nyalakan Mesin"</span>
                                    <span className="text-[9px] bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-md text-gray-500">"Dinginkan Kabin"</span>
                                    <span className="text-[9px] bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-md text-gray-500">"Buka Profil"</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleListening}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all ${isListening ? 'bg-primary text-white ring-8 ring-primary/20' : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-primary'}`}
            >
                {isListening ? <Mic size={24} /> : <MicOff size={24} className="opacity-50" />}
            </motion.button>
        </div>
    );
};

export default VoiceAssistant;
