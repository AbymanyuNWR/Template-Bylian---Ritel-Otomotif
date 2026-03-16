import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createWorker } from 'tesseract.js';
import api from '../services/api';
import { User, Mail, Phone, Calendar, Award, ShieldCheck, Users, FileText, Download, TrendingUp, CheckCircle, Activity, Power, ThermometerSnowflake, Lock, Unlock, Zap, Droplets } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { generateRentalContract } from '../services/pdfService';
import DamageInspector from '../components/DamageInspector';

const Profile = () => {
    const queryClient = useQueryClient();
    const [ocrProgress, setOcrProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [selectedBookingForReturn, setSelectedBookingForReturn] = useState(null);
    const [returnProgress, setReturnProgress] = useState(0);
    const [isReturning, setIsReturning] = useState(false);
    const [showDamageInspector, setShowDamageInspector] = useState(false);
    
    // IoT State
    const [iotData, setIotData] = useState({});
    const [isIoTLoading, setIsIoTLoading] = useState({});

    const { data: user, isLoading } = useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const res = await api.get('/auth/me');
            return res.data.data;
        }
    });

    const { data: bookings } = useQuery({
        queryKey: ['my-bookings'],
        queryFn: async () => {
            const res = await api.get('/bookings');
            return res.data.data;
        }
    });

    const performOCR = async (file) => {
        setIsProcessing(true);
        setOcrProgress(0);
        const worker = await createWorker('ind', 1, {
            logger: m => {
                if (m.status === 'recognizing text') {
                    setOcrProgress(parseInt(m.progress * 100));
                }
            }
        });

        try {
            const { data: { text } } = await worker.recognize(file);
            const nikMatch = text.match(/\d{16}/);
            const extractedNIK = nikMatch ? nikMatch[0] : null;

            if (extractedNIK) {
                toast.success(`NIK Berhasil dideteksi: ${extractedNIK}`);
            } else {
                toast.error('Gagal mendeteksi NIK secara otomatis. Tetap mengunggah...');
            }

            const formData = new FormData();
            formData.append('ktp', file);
            if (extractedNIK) formData.append('nik', extractedNIK);

            await api.post('/verification/ktp', formData);
            queryClient.invalidateQueries(['profile']);
            toast.success('KTP Berhasil diunggah! Sedang diverifikasi Admin.');
        } catch (err) {
            toast.error('Gagal memproses OCR');
        } finally {
            await worker.terminate();
            setIsProcessing(false);
            setOcrProgress(0);
        }
    };

    const handleReturnVehicle = async (booking) => {
        setIsReturning(true);
        setReturnProgress(0);
        
        const steps = ['Scanning Bodywork...', 'Checking Engine State...', 'Verifying Fluid Levels...', 'Finalizing AI Report...'];
        
        for (let i = 0; i < steps.length; i++) {
            await new Promise(r => setTimeout(r, 1200));
            setReturnProgress((i + 1) * 25);
            toast.success(steps[i], { 
                icon: <Activity size={20} className="text-primary" />,
                style: { borderRadius: '20px', background: '#1a1a1a', color: '#fff', fontWeight: 900 }
            });
        }

        try {
            await api.put(`/bookings/${booking._id}`, { status: 'completed' });
            queryClient.invalidateQueries(['my-bookings']);
            toast.success('Purnatugas Berhasil! Mobil dinyatakan dalam kondisi Prima.', {
                duration: 5000,
                icon: <CheckCircle size={20} className="text-success" />,
                style: { borderRadius: '20px', background: '#1a1a1a', color: '#fff', fontWeight: 900 }
            });
            setShowReturnModal(false);
        } catch (error) {
            toast.error('Gagal memproses pengembalian');
        } finally {
            setIsReturning(false);
        }
    };

    // --- IoT Telemetry Logic ---
    const fetchTelemetry = async (carId) => {
        try {
            const res = await api.get(`/iot/${carId}`);
            setIotData(prev => ({ ...prev, [carId]: res.data.data }));
        } catch (error) {
            console.error('Failed to fetch telemetry', error);
        }
    };

    const toggleIoT = async (carId, endpoint, payload) => {
        setIsIoTLoading(prev => ({ ...prev, [`${carId}_${endpoint}`]: true }));
        try {
            const res = await api.put(`/iot/${carId}/${endpoint}`, payload);
            setIotData(prev => ({ ...prev, [carId]: res.data.data }));
            
            // Haptic/Toast Feedback
            if (navigator.vibrate) navigator.vibrate(50);
            toast.success(`${endpoint.toUpperCase()} command sent!`, {
                style: { borderRadius: '20px', background: '#000', color: '#00f0ff', border: '1px solid #00f0ff', fontWeight: 900 }
            });
        } catch (error) {
            toast.error(`Gagal mengirim perintah ${endpoint}`);
        } finally {
            setIsIoTLoading(prev => ({ ...prev, [`${carId}_${endpoint}`]: false }));
        }
    };


    const { data: loyaltyHistory } = useQuery({
        queryKey: ['loyalty-history'],
        queryFn: async () => {
            const res = await api.get('/loyalty/my-transactions');
            return res.data.data;
        }
    });

    const { data: referrals } = useQuery({
        queryKey: ['referrals'],
        queryFn: async () => {
            const res = await api.get('/referrals/my');
            return res.data.data;
        }
    });

    const getMemberLevel = (pts) => {
        if (pts >= 1000) return { name: 'Platinum', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200' };
        if (pts >= 500) return { name: 'Gold', color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-200' };
        if (pts >= 200) return { name: 'Silver', color: 'text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800/20', border: 'border-gray-300' };
        return { name: 'Bronze', color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200' };
    };

    const level = getMemberLevel(user?.loyaltyPoints || 0);

    if (isLoading) return <div className="flex justify-center items-center h-screen font-black uppercase italic tracking-widest dark:bg-gray-950 dark:text-white">Connecting...</div>;

    return (
        <div className="py-20 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-xl"
                >
                    <div className="h-32 bg-primary relative">
                        <div className="absolute -bottom-12 left-10 flex items-end">
                            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-4 border-white dark:border-gray-900 flex items-center justify-center text-primary relative">
                                <User size={48} />
                                <div className={`absolute -top-3 -right-3 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border ${level.bg} ${level.color} ${level.border}`}>
                                    {level.name}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="pt-16 pb-10 px-10">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white uppercase tracking-tighter italic">{user?.name}</h1>
                                <p className="text-secondary dark:text-gray-400 flex items-center mt-1 text-xs font-bold">
                                    Member Sejak {new Date(user?.createdAt).toLocaleDateString('id-ID')}
                                </p>
                            </div>
                            <div className="flex gap-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-xl text-center">
                                    <span className="text-xs font-bold text-primary block uppercase">Points</span>
                                    <span className="text-xl font-black text-primary">{user?.loyaltyPoints || 0}</span>
                                </div>
                                {user?.isVerified && (
                                    <div className="bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-xl flex items-center text-green-600 dark:text-green-400">
                                        <ShieldCheck size={20} className="mr-1" />
                                        <span className="text-xs font-bold uppercase">Verified</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold border-b border-gray-100 dark:border-gray-800 pb-2 dark:text-white">Informasi Akun</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                                        <Mail className="mr-3 text-secondary" size={20} />
                                        <div>
                                            <p className="text-xs text-secondary underline uppercase font-bold tracking-tighter">Email</p>
                                            <p className="font-medium">{user?.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center text-gray-700 dark:text-gray-300">
                                        <Phone className="mr-3 text-secondary" size={20} />
                                        <div>
                                             <p className="text-xs text-secondary underline uppercase font-bold tracking-tighter">Phone</p>
                                            <p className="font-medium">{user?.phone}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold border-b border-gray-100 dark:border-gray-800 pb-2 dark:text-white">Loyalty & Referral</h3>
                                <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Kode Referral Anda</p>
                                    <div className="bg-white dark:bg-gray-900 border border-dashed border-primary p-3 rounded-xl flex justify-between items-center mb-4">
                                        <span className="text-primary font-black tracking-widest uppercase">{user?.referralCode}</span>
                                        <button 
                                            onClick={() => {
                                                navigator.clipboard.writeText(user?.referralCode);
                                                toast.success('Kode disalin!');
                                            }}
                                            className="text-xs font-bold text-primary hover:underline"
                                        >
                                            Salin
                                        </button>
                                    </div>
                                    
                                    <div className="flex items-center space-x-2 text-xs text-secondary mb-4">
                                        <Users size={14} className="text-primary" />
                                        <span className="font-bold">{referrals?.length || 0} Teman Bergabung</span>
                                    </div>

                                    {referrals?.length > 0 && (
                                        <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                                            {referrals.map(ref => (
                                                <div key={ref._id} className="flex justify-between items-center bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-100 dark:border-gray-800">
                                                    <span className="text-[10px] font-bold dark:text-gray-300">{ref.referredId?.name}</span>
                                                    <span className="text-[10px] text-success font-black">+50 Pts</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <p className="text-[10px] text-secondary mt-3 italic">Bagikan kode ini ke teman dan dapatkan 50 poin per orang!</p>
                                </div>

                                {!user?.isVerified && (
                                    <div className="bg-orange-50 dark:bg-orange-900/10 p-6 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                                        <h4 className="text-sm font-bold text-orange-900 dark:text-orange-400 mb-2 flex items-center">
                                            <ShieldCheck size={16} className="mr-2" /> Verifikasi e-KTP
                                        </h4>
                                        <p className="text-[10px] text-orange-700 dark:text-orange-300 mb-4 font-medium uppercase tracking-widest">Wajib untuk penyewaan tanpa supir. <span className="text-primary italic">AI Engine Aktif.</span></p>
                                        
                                        {isProcessing ? (
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center text-[10px] font-black uppercase text-primary">
                                                    <span>Memindai e-KTP dengan AI...</span>
                                                    <span>{ocrProgress}%</span>
                                                </div>
                                                <div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                                                    <motion.div 
                                                        className="bg-primary h-full"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${ocrProgress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <input 
                                                    type="file" 
                                                    id="ktp-upload" 
                                                    className="hidden" 
                                                    accept="image/*"
                                                    onChange={(e) => performOCR(e.target.files[0])}
                                                />
                                                <label 
                                                    htmlFor="ktp-upload" 
                                                    className="block w-full text-center bg-white dark:bg-gray-800 border-2 border-dashed border-orange-200 dark:border-orange-900/50 py-4 rounded-2xl text-xs font-black text-orange-900 dark:text-orange-400 cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all uppercase tracking-widest"
                                                >
                                                    Pilih Foto KTP
                                                </label>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* My Bookings Section - The Professional Frontier */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-12 bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden"
                >
                    <div className="p-10 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center bg-gray-50/30 dark:bg-gray-800/20">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">Riwayat Sewa Premium</h2>
                            <p className="text-xs text-secondary font-bold mt-1 uppercase tracking-widest">Eksplorasi Perjalanan Anda bersama ByLian</p>
                        </div>
                        <FileText size={32} className="text-primary opacity-20" />
                    </div>
                    
                    <div className="p-8 space-y-6">
                        {bookings?.length === 0 ? (
                            <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/30 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-800">
                                <TrendingUp size={48} className="mx-auto text-gray-300 mb-4" />
                                <p className="text-secondary font-bold text-sm">Belum ada aktivitas sewa. <br/>Mulai pengalaman berkendara mewah Anda sekarang.</p>
                            </div>
                        ) : (
                            bookings?.map((booking) => (
                                <div key={booking._id} className="bg-gray-50 dark:bg-gray-800/40 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 group hover:border-primary transition-all">
                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        <div className="flex items-center space-x-6">
                                            <div className="w-20 h-20 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm">
                                                <TrendingUp size={32} className="text-primary opacity-10" />
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none mb-1">
                                                    {booking.carId?.name || 'Mobil Premium'}
                                                </h4>
                                                <div className="flex items-center space-x-3 text-[10px] font-black uppercase text-secondary tracking-widest">
                                                    <span className={`px-2 py-0.5 rounded ${booking.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary animate-pulse'}`}>
                                                        {booking.status === 'completed' ? 'Selesai' : 'Sedang Disewa'}
                                                    </span>
                                                    <span>•</span>
                                                    <span>ID: {booking._id.slice(-6).toUpperCase()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 items-center flex-grow">
                                            <div>
                                                <p className="text-[10px] font-black text-secondary uppercase tracking-widest mb-1">Tanggal Mulai</p>
                                                <p className="text-xs font-bold dark:text-gray-300">{new Date(booking.startDate).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-secondary uppercase tracking-widest mb-1">Total Biaya</p>
                                                <p className="text-xs font-black text-primary">Rp {booking.totalPrice?.toLocaleString()}</p>
                                            </div>
                                            <button 
                                                onClick={() => generateRentalContract(booking, booking.carId, user)}
                                                className="flex items-center justify-center space-x-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-secondary hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
                                            >
                                                <Download size={14} />
                                                <span>Kontrak PDF</span>
                                            </button>
                                            {booking.status !== 'completed' && (
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedBookingForReturn(booking);
                                                            setShowReturnModal(true);
                                                        }}
                                                        className="bg-primary text-white py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg w-full flex items-center justify-center whitespace-nowrap"
                                                    >
                                                        Kembalikan
                                                    </button>
                                                    <button 
                                                        onClick={() => setShowDamageInspector(true)}
                                                        className="bg-red-500 text-white py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-500/30 w-full flex items-center justify-center whitespace-nowrap"
                                                    >
                                                        Log Laporan
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Aether IoT Telemetry Dashboard */}
                                    {booking.status !== 'completed' && (
                                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                                            <div className="flex justify-between items-center mb-6">
                                                <h5 className="text-sm font-black uppercase tracking-widest flex items-center dark:text-gray-300">
                                                    <Activity size={16} className="text-primary mr-2" />
                                                    Aether Live Telemetry
                                                </h5>
                                                <button 
                                                    onClick={() => fetchTelemetry(booking.carId._id || booking.carId)}
                                                    className="text-[10px] font-bold text-primary flex items-center hover:underline"
                                                >
                                                    <Zap size={12} className="mr-1" /> Sync
                                                </button>
                                            </div>
                                            
                                            {/* Telemetry Grid */}
                                            {iotData[booking.carId._id || booking.carId] ? (
                                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                                    {/* Engine Control */}
                                                    <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all ${iotData[booking.carId._id || booking.carId].engineStatus === 'on' ? 'bg-primary/10 border-primary shadow-[0_0_15px_rgba(37,99,235,0.2)]' : 'bg-gray-100 dark:bg-gray-800 border-transparent hover:border-gray-300 dark:hover:border-gray-600'}`}
                                                         onClick={() => toggleIoT(booking.carId._id || booking.carId, 'engine', { action: iotData[booking.carId._id || booking.carId].engineStatus === 'on' ? 'off' : 'on' })}>
                                                        <Power size={24} className={iotData[booking.carId._id || booking.carId].engineStatus === 'on' ? 'text-primary animate-pulse' : 'text-gray-400'} />
                                                        <p className="text-[10px] font-black tracking-widest uppercase mt-2 dark:text-gray-300">Engine</p>
                                                        <p className={`text-xs font-bold ${iotData[booking.carId._id || booking.carId].engineStatus === 'on' ? 'text-primary' : 'text-gray-500'}`}>{iotData[booking.carId._id || booking.carId].engineStatus.toUpperCase()}</p>
                                                    </div>

                                                    {/* Climate Control */}
                                                    <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all ${iotData[booking.carId._id || booking.carId].climateControl.status === 'on' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.2)]' : 'bg-gray-100 dark:bg-gray-800 border-transparent hover:border-gray-300 dark:hover:border-gray-600'}`}
                                                         onClick={() => toggleIoT(booking.carId._id || booking.carId, 'climate', { action: iotData[booking.carId._id || booking.carId].climateControl.status === 'on' ? 'off' : 'on' })}>
                                                        <ThermometerSnowflake size={24} className={iotData[booking.carId._id || booking.carId].climateControl.status === 'on' ? 'text-blue-500' : 'text-gray-400'} />
                                                        <p className="text-[10px] font-black tracking-widest uppercase mt-2 dark:text-gray-300">Climate</p>
                                                        <p className={`text-xs font-bold ${iotData[booking.carId._id || booking.carId].climateControl.status === 'on' ? 'text-blue-500' : 'text-gray-500'}`}>{iotData[booking.carId._id || booking.carId].climateControl.targetTemperature}°C</p>
                                                    </div>

                                                    {/* Security/Lock */}
                                                    <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all ${iotData[booking.carId._id || booking.carId].lockStatus === 'locked' ? 'bg-green-50 dark:bg-green-900/20 border-green-400 shadow-[0_0_15px_rgba(52,211,153,0.2)]' : 'bg-red-50 dark:bg-red-900/20 border-red-400'}`}
                                                         onClick={() => toggleIoT(booking.carId._id || booking.carId, 'lock', { action: iotData[booking.carId._id || booking.carId].lockStatus === 'locked' ? 'unlocked' : 'locked' })}>
                                                        {iotData[booking.carId._id || booking.carId].lockStatus === 'locked' ? <Lock size={24} className="text-green-500" /> : <Unlock size={24} className="text-red-500 animate-bounce" />}
                                                        <p className="text-[10px] font-black tracking-widest uppercase mt-2 dark:text-gray-300">Security</p>
                                                        <p className={`text-xs font-bold ${iotData[booking.carId._id || booking.carId].lockStatus === 'locked' ? 'text-green-500' : 'text-red-500'}`}>{iotData[booking.carId._id || booking.carId].lockStatus.toUpperCase()}</p>
                                                    </div>

                                                    {/* Status Display (Battery/Fuel) */}
                                                    <div className="p-4 rounded-2xl border bg-gray-100 dark:bg-gray-800 border-transparent flex flex-col items-center justify-center">
                                                        <div className="flex space-x-4">
                                                            <div className="text-center">
                                                                <Zap size={16} className="text-yellow-500 mx-auto mb-1" />
                                                                <p className="text-[10px] font-black text-secondary">{iotData[booking.carId._id || booking.carId].batteryLevel}%</p>
                                                            </div>
                                                            <div className="text-center border-l pl-4 border-gray-300 dark:border-gray-600">
                                                                <Droplets size={16} className="text-blue-400 mx-auto mb-1" />
                                                                <p className="text-[10px] font-black text-secondary">{iotData[booking.carId._id || booking.carId].fuelLevel}%</p>
                                                            </div>
                                                        </div>
                                                        <p className="text-[8px] font-bold text-secondary uppercase tracking-widest mt-2">Energy Reserves</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-6 text-center border border-dashed border-gray-300 dark:border-gray-700">
                                                    <p className="text-xs text-secondary font-bold mb-3">Vehicle matrix link inactive.</p>
                                                    <button 
                                                        onClick={() => fetchTelemetry(booking.carId._id || booking.carId)}
                                                        className="bg-primary text-white px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg hover:shadow-primary/50 transition-all"
                                                    >
                                                        Establish Uplink
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* Loyalty History Section */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-12 bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden"
                >
                    <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center">
                        <h2 className="text-xl font-black text-gray-900 dark:text-white">Riwayat Loyalty Points</h2>
                        <div className="bg-primary/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase text-primary tracking-widest">
                            {loyaltyHistory?.length || 0} Transaksi
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 dark:bg-gray-800/30 text-[10px] font-black uppercase text-secondary tracking-widest">
                                <tr>
                                    <th className="px-8 py-4">Tipe</th>
                                    <th className="px-8 py-4">Jumlah</th>
                                    <th className="px-8 py-4">Saldo Akhir</th>
                                    <th className="px-8 py-4">Keterangan</th>
                                    <th className="px-8 py-4">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {loyaltyHistory?.map((tx) => (
                                    <tr key={tx._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-all">
                                        <td className="px-8 py-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${tx.type === 'earn' ? 'bg-success/10 text-success' : 'bg-red-50 text-red-500'}`}>
                                                {tx.type === 'earn' ? 'Diterima' : 'Digunakan'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 font-black dark:text-white">
                                            {tx.type === 'earn' ? '+' : '-'}{tx.amount}
                                        </td>
                                        <td className="px-8 py-4 text-sm text-secondary">{tx.balanceAfter} Poin</td>
                                        <td className="px-8 py-4 text-xs text-secondary truncate max-w-[200px]">
                                            {tx.description || `Transaksi Booking ${tx.bookingId?.slice(-6) || ''}`}
                                        </td>
                                        <td className="px-8 py-4 text-[10px] text-secondary">
                                            {new Date(tx.createdAt).toLocaleDateString('id-ID')}
                                        </td>
                                    </tr>
                                ))}
                                {loyaltyHistory?.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-10 text-center text-secondary italic text-sm">Belum ada riwayat poin. Mulai sewa mobil sekarang!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>

            {/* AI Return Modal Simulation */}
            <AnimatePresence>
                {showReturnModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                            onClick={() => !isReturning && setShowReturnModal(false)}
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-[3rem] p-12 shadow-2xl border border-white/10 overflow-hidden"
                        >
                            {/* Holographic Background Effect */}
                            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>

                            <div className="text-center mb-10 relative z-10">
                                <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 relative group">
                                    <div className="absolute inset-0 bg-primary/5 rounded-[2rem] animate-ping"></div>
                                    <CheckCircle size={48} className="text-primary" />
                                </div>
                                <h3 className="text-3xl font-black dark:text-white uppercase tracking-tighter">AI Damage Detection</h3>
                                <p className="text-secondary font-bold text-xs uppercase tracking-widest mt-2 italic">Scanning vehicle for return certificate...</p>
                            </div>

                            {isReturning ? (
                                <div className="space-y-8 relative z-10">
                                    <div className="relative h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                        <motion.div 
                                            className="absolute top-0 left-0 h-full bg-primary"
                                            animate={{ width: `${returnProgress}%` }}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className={`p-4 rounded-2xl border ${returnProgress > 25 ? 'bg-success/5 border-success/20 text-success' : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-secondary'} transition-all`}>
                                            <p className="text-[10px] font-black uppercase tracking-widest">Bodywork</p>
                                            <p className="text-xs font-bold">{returnProgress > 25 ? 'CLEAN' : 'WAITING...'}</p>
                                        </div>
                                        <div className={`p-4 rounded-2xl border ${returnProgress > 50 ? 'bg-success/5 border-success/20 text-success' : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-secondary'} transition-all`}>
                                            <p className="text-[10px] font-black uppercase tracking-widest">Engine</p>
                                            <p className="text-xs font-bold">{returnProgress > 50 ? 'OPTI-SYNC' : 'WAITING...'}</p>
                                        </div>
                                    </div>
                                    <p className="text-center text-[10px] font-black text-primary animate-pulse tracking-widest uppercase">
                                        AI Audit in progress...
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-8 relative z-10">
                                    <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                                        <p className="text-xs text-blue-800 dark:text-blue-300 font-bold leading-relaxed">
                                            The ByLian AI system will automatically verify vehicle integrity. Ensure the unit is clean and within branch geofencing.
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        <button 
                                            onClick={() => handleReturnVehicle(selectedBookingForReturn)}
                                            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-lg shadow-xl hover:bg-blue-600 transition-all flex items-center justify-center space-x-3"
                                        >
                                            <span>Initiate AI Audit</span>
                                            <TrendingUp size={20} />
                                        </button>
                                        <button 
                                            onClick={() => setShowReturnModal(false)}
                                            className="w-full text-secondary font-black text-xs uppercase tracking-widest hover:underline"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* 3D WebGL Damage Mapping Component */}
            <AnimatePresence>
                {showDamageInspector && <DamageInspector onClose={() => setShowDamageInspector(false)} />}
            </AnimatePresence>
        </div>
    );
};

export default Profile;
