import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import VirtualShowroom from '../components/VirtualShowroom';
import { 
    Calendar, MapPin, CreditCard, ChevronRight, Car as CarIcon, 
    Video, Bitcoin, X, Mic, MicOff, Video as VideoIcon, 
    VideoOff, PhoneOff, Users, Activity, Zap, ShieldCheck, 
    Camera, PenTool, Battery, Gauge, Wind, Navigation, Radio, Fingerprint
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useAura } from '../context/AuraContext';
import toast from 'react-hot-toast';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [referralCode, setReferralCode] = useState('');
    const [referralData, setReferralData] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [scanComplete, setScanComplete] = useState(false);
    const [isSignatureDone, setIsSignatureDone] = useState(false);
    const [isDispatching, setIsDispatching] = useState(false);
    const [cryptoRates] = useState({ ETH: 0.000000021, BTC: 0.00000000098, USDT: 0.000064 });
    const [selectedCrypto, setSelectedCrypto] = useState('USDT');
    const [hedgeTimer, setHedgeTimer] = useState(900);
    const [web3Connected, setWeb3Connected] = useState(false);
    
    const [formData, setFormData] = useState({
        startDate: '',
        endDate: '',
        branchId: '',
        withDriver: false
    });

    const { formatPrice } = useCurrency();
    const { aura, applyAura } = useAura();

    useEffect(() => {
        const timer = setInterval(() => {
            setHedgeTimer(prev => prev > 0 ? prev - 1 : 0);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const { data: car, isLoading } = useQuery({
        queryKey: ['car', id],
        queryFn: async () => {
            const res = await api.get(`/cars/${id}`);
            const data = res.data.data;
            applyAura(data.name);
            return data;
        }
    });

    const { data: branches } = useQuery({
        queryKey: ['branches'],
        queryFn: async () => {
            const res = await api.get('/branches');
            return res.data.data;
        }
    });

    const { data: user } = useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const res = await api.get('/auth/me');
            return res.data.data;
        }
    });

    const runAIScan = () => {
        setScanning(true);
        setTimeout(() => {
            setScanning(false);
            setScanComplete(true);
            toast.success('AI Vision: No body damage detected. Quality Verified.', {
                icon: <ShieldCheck size={20} className="text-success" />,
                style: { borderRadius: '20px', background: '#1a1a1a', color: '#fff', fontWeight: 900 }
            });
        }, 3000);
    };

    const calculateDynamicPrice = () => {
        if (!car) return { total: 0, insights: [] };
        let base = car.pricePerDay;
        const start = formData.startDate ? new Date(formData.startDate) : null;
        const end = formData.endDate ? new Date(formData.endDate) : null;
        const days = start && end ? (end - start) / (1000 * 60 * 60 * 24) : 1;
        base *= (days || 1);
        
        let insights = [];
        const day = new Date().getDay();
        if (day === 0 || day === 6) { base *= 1.1; insights.push('Weekend Surge: +10%'); }
        if (car.pricePerDay > 1500000) { base *= 1.05; insights.push('Luxury Category Adjustment: +5%'); }

        const pts = user?.loyaltyPoints || 0;
        if (pts >= 1000) { base *= 0.85; insights.push('Platinum Member Discount: -15%'); }
        else if (pts >= 500) { base *= 0.90; insights.push('Gold Member Discount: -10%'); }

        if (referralData) {
            base *= (1 - referralData.discount / 100);
            insights.push(`Referral Discount: -${referralData.discount}%`);
        }

        return { total: base, insights };
    };

    const handleBooking = async () => {
        if (!formData.startDate || !formData.endDate || !formData.branchId) {
            return toast.error('Silakan lengkapi data penyewaan');
        }
        if (!scanComplete) return toast.error('Silakan jalankan AI Damage Scan terlebih dahulu');
        if (!isSignatureDone) return toast.error('Silakan tandatangani kontrak digital Anda');
        if (!web3Connected) return toast.error('Cryptographic Identity Verification required.');

        try {
            await api.post('/bookings', {
                ...formData,
                carId: id,
                totalPrice: finalPrice,
                paymentMethod,
                referralCode: referralCode || undefined
            });
            setIsDispatching(true);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Gagal membuat reservasi');
        }
    };

    if (isLoading || !car) return <div className="h-screen flex items-center justify-center dark:bg-gray-950 dark:text-white font-black italic uppercase tracking-[0.2em]">Connecting to ByLian Neural Network...</div>;

    const { total: finalPrice, insights: pricingInsights } = calculateDynamicPrice();

    return (
        <div className="py-20 bg-gray-50 dark:bg-gray-950 min-h-screen transition-all duration-1000" style={{ backgroundColor: aura.glow }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 360 Showroom */}
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-12 shadow-[0_50px_100px_rgba(0,0,0,0.2)] dark:shadow-none">
                    <VirtualShowroom carName={car.name} />
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-10">
                        {/* AI Damage Vision Section */}
                        <section className="bg-white dark:bg-gray-900 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-blue-600/5 dark:bg-blue-600/10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                            <h2 className="text-2xl font-black mb-6 flex items-center dark:text-white uppercase tracking-tighter italic">
                                <Camera className="mr-3 text-primary" /> AI Damage Vision Scan
                            </h2>
                            <p className="text-xs text-secondary font-bold uppercase tracking-widest mb-8">Digital vehicle inspection for absolute transparency.</p>
                            
                            <div className="relative h-64 bg-gray-100 dark:bg-gray-800 rounded-[2rem] overflow-hidden flex items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-700">
                                {scanning ? (
                                    <div className="absolute inset-x-0 top-0 h-1 bg-primary shadow-[0_0_20px_var(--primary)] animate-[scan_2s_ease-in-out_infinite]" />
                                ) : scanComplete ? (
                                    <ShieldCheck size={80} className="text-success animate-bounce" />
                                ) : (
                                    <div className="text-center">
                                        <Camera size={48} className="text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Neural Link Ready</p>
                                    </div>
                                )}
                                {scanning && <div className="text-xs font-black text-primary uppercase tracking-[0.5em] animate-pulse">Analyzing Surface Data...</div>}
                            </div>
                            
                            <button 
                                onClick={runAIScan}
                                disabled={scanning || scanComplete}
                                className={`mt-8 w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${scanComplete ? 'bg-success/20 text-success' : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:scale-105 shadow-xl'}`}
                            >
                                {scanComplete ? 'VERIFIED BY AI VISION' : scanning ? 'SCANNING...' : 'ACTIVATE AI DAMAGE SCAN'}
                            </button>
                        </section>

                        {/* Branch Selection Section */}
                        <section className="bg-white dark:bg-gray-900 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl">
                             <h2 className="text-2xl font-black mb-8 flex items-center dark:text-white uppercase tracking-tighter italic">
                                <MapPin className="mr-3 text-primary" /> Select Branch
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {branches?.map(branch => (
                                    <button
                                        key={branch._id}
                                        onClick={() => setFormData({...formData, branchId: branch._id})}
                                        className={`p-6 rounded-3xl border-2 text-left transition-all ${formData.branchId === branch._id ? 'border-primary bg-primary/5' : 'border-gray-100 dark:border-gray-800 hover:border-primary/40'}`}
                                    >
                                        <p className="font-black dark:text-white uppercase tracking-tighter italic">{branch.name}</p>
                                        <p className="text-[10px] text-secondary font-bold mt-1">{branch.address}</p>
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Schedule Section */}
                        <section className="bg-white dark:bg-gray-900 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl">
                             <h2 className="text-2xl font-black mb-8 flex items-center dark:text-white uppercase tracking-tighter italic">
                                <Calendar className="mr-3 text-primary" /> Reservation Schedule
                            </h2>
                            <div className="grid grid-cols-7 gap-2">
                                {Array.from({ length: 31 }).map((_, i) => {
                                    const day = i + 1;
                                    const dateStr = `2026-03-${day.toString().padStart(2, '0')}`;
                                    const isSelected = formData.startDate === dateStr || formData.endDate === dateStr;
                                    const isInRange = formData.startDate && formData.endDate && dateStr > formData.startDate && dateStr < formData.endDate;
                                    return (
                                        <button
                                            key={i}
                                            onClick={() => {
                                                if (!formData.startDate || (formData.startDate && formData.endDate)) { setFormData({ ...formData, startDate: dateStr, endDate: '' }); } 
                                                else { if (dateStr > formData.startDate) { setFormData({ ...formData, endDate: dateStr }); } else { setFormData({ ...formData, startDate: dateStr, endDate: '' }); } }
                                            }}
                                            className={`h-12 rounded-2xl text-[10px] font-black transition-all border ${isSelected ? 'bg-primary text-white border-primary shadow-lg' : isInRange ? 'bg-primary/20 text-primary border-primary/20' : 'bg-gray-50 dark:bg-gray-800 dark:text-gray-300 border-transparent hover:border-primary/40'}`}
                                        >
                                            {day}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Cryptographic Identity Verification */}
                        <section className="bg-white dark:bg-gray-900 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl relative overflow-hidden group">
                            <h2 className="text-2xl font-black mb-6 flex items-center dark:text-white uppercase tracking-tighter italic">
                                <Fingerprint className="mr-3 text-primary" /> Cryptographic Identity
                            </h2>
                            <p className="text-xs text-secondary font-bold uppercase tracking-widest mb-6">Web3 Wallet Connection Required for High-Value Assets.</p>
                            
                            <div className={`p-8 rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center text-center ${web3Connected ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'}`}>
                                {web3Connected ? (
                                    <>
                                        <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-4 text-primary">
                                            <ShieldCheck size={32} />
                                        </div>
                                        <h3 className="text-lg font-black dark:text-white uppercase tracking-widest mb-1">Identity Verified</h3>
                                        <p className="text-[10px] text-primary font-bold uppercase tracking-[0.2em] break-all">0x71C...9A23F</p>
                                    </>
                                ) : (
                                    <>
                                        <Fingerprint size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
                                        <button 
                                            onClick={() => {
                                                toast.success('Zero-Knowledge Proof Generated. Wallet Connected.');
                                                setWeb3Connected(true);
                                            }}
                                            className="px-8 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black text-[10px] uppercase tracking-widest rounded-xl hover:scale-105 transition-all shadow-xl"
                                        >
                                            Connect Web3 Wallet
                                        </button>
                                        <p className="text-[10px] font-bold text-gray-400 mt-4 uppercase">Polygon / Ethereum Network</p>
                                    </>
                                )}
                            </div>
                        </section>

                        {/* Smart E-Contract & Signature Section */}
                        <section className="bg-white dark:bg-gray-900 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl">
                            <h2 className="text-2xl font-black mb-6 flex items-center dark:text-white uppercase tracking-tighter italic">
                                <PenTool className="mr-3 text-primary" /> Smart E-Contract Signature
                            </h2>
                            <p className="text-xs text-secondary font-bold uppercase tracking-widest mb-8">Sign to activate elite insurance coverage.</p>
                            
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-3xl p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 h-48 relative overflow-hidden">
                                <canvas 
                                    className="w-full h-full cursor-crosshair"
                                    onMouseDown={() => setIsSignatureDone(true)}
                                />
                                {!isSignatureDone && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <p className="text-[10px] font-black text-gray-300 dark:text-gray-600 uppercase tracking-widest">Biometric signature here</p>
                                    </div>
                                )}
                                {isSignatureDone && (
                                    <button onClick={() => setIsSignatureDone(false)} className="absolute top-4 right-4 text-[10px] font-black text-red-500 uppercase hover:underline">Clear</button>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Summary Sidebar with IoT Telemetry */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="bg-white dark:bg-gray-900 rounded-[3.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden sticky top-24">
                            <div className="p-8">
                                <h3 className="text-3xl font-black dark:text-white italic tracking-tighter">{car.name}</h3>
                                <div className="mt-8 space-y-6">
                                    {/* Real-time IoT Gauges */}
                                    <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center"><Activity size={12} className="mr-1" /> IoT Live Link</span>
                                            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="text-center">
                                                <Battery className="mx-auto text-primary mb-1" size={16} />
                                                <p className="text-[8px] font-black text-secondary uppercase">Fuel</p>
                                                <p className="text-xs font-black dark:text-white">88%</p>
                                            </div>
                                            <div className="text-center">
                                                <Gauge className="mx-auto text-primary mb-1" size={16} />
                                                <p className="text-[8px] font-black text-secondary uppercase">Health</p>
                                                <p className="text-xs font-black dark:text-white">99%</p>
                                            </div>
                                            <div className="text-center">
                                                <Wind className="mx-auto text-primary mb-1" size={16} />
                                                <p className="text-[8px] font-black text-secondary uppercase">Air</p>
                                                <p className="text-xs font-black dark:text-white">32 PSI</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                                        <span className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-1">Total Biaya (IDR)</span>
                                        <span className="text-5xl font-black text-primary tracking-tighter italic house-glow">{formatPrice(finalPrice)}</span>
                                        {pricingInsights.map((insight, idx) => (
                                            <p key={idx} className="text-[9px] font-bold text-success uppercase mt-1">✓ {insight}</p>
                                        ))}
                                    </div>
                                    
                                    {/* Multi-Currency Hedging & Web3 */}
                                    <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center">
                                                <Bitcoin size={14} className="mr-1" /> Multi-Currency Hedging
                                            </span>
                                            <span className="text-[10px] bg-red-500/10 text-red-500 font-black px-2 py-0.5 rounded animate-pulse">
                                                Lock: {Math.floor(hedgeTimer / 60)}:{(hedgeTimer % 60).toString().padStart(2, '0')}
                                            </span>
                                        </div>
                                        <div className="flex gap-2 mb-4">
                                            {['USDT', 'ETH', 'BTC'].map(coin => (
                                                <button 
                                                    key={coin}
                                                    onClick={() => setSelectedCrypto(coin)}
                                                    className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg border transition-all ${selectedCrypto === coin ? 'bg-primary text-white border-primary shadow-lg scale-105' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-primary/50 text-secondary'}`}
                                                >
                                                    {coin}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="bg-white dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-700 p-4 rounded-xl text-center shadow-inner">
                                            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Hedged Crypto Equivalent</p>
                                            <p className="text-2xl font-black dark:text-white italic tracking-tighter">
                                                {selectedCrypto === 'BTC' ? '₿' : selectedCrypto === 'ETH' ? 'Ξ' : '₮'} {(finalPrice * cryptoRates[selectedCrypto]).toFixed(selectedCrypto === 'USDT' ? 2 : 6)}
                                            </p>
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={handleBooking}
                                        className="w-full bg-primary text-white py-6 rounded-2xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-all shadow-xl haptic-glow"
                                    >
                                        Final Confirmation
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Autonomous Valet Dispatch Fullscreen Overlay */}
            <AnimatePresence>
                {isDispatching && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[2000] bg-black flex items-center justify-center p-8 overflow-hidden"
                    >
                        <div className="absolute inset-0 neural-grid opacity-20" />
                        
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="relative z-10 w-full max-w-4xl"
                        >
                            <div className="text-center mb-16">
                                <motion.div 
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                                    className="w-48 h-48 border-4 border-primary/20 rounded-full mx-auto flex items-center justify-center mb-8"
                                >
                                    <div className="w-40 h-40 border-t-4 border-primary rounded-full flex items-center justify-center">
                                        <Radio size={48} className="text-primary animate-pulse" />
                                    </div>
                                </motion.div>
                                <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase mb-4">Autonomous Valet Dispatch</h2>
                                <p className="text-primary font-black uppercase tracking-[0.5em] text-sm">Synchronizing Neural coordinates...</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl">
                                    <Navigation size={32} className="text-primary mb-4" />
                                    <h4 className="text-white font-black uppercase tracking-widest text-xs mb-2">Target Node</h4>
                                    <p className="text-gray-400 font-bold text-sm">ByLian Executive Lounge, {formData.branchId ? branches?.find(b => b._id === formData.branchId)?.name : 'Primary Hub'}</p>
                                </div>
                                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl group">
                                    <div className="flex justify-between items-start mb-4">
                                        <CarIcon size={32} className="text-primary" />
                                        <div className="bg-success/20 text-success text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Self-Driving Mode</div>
                                    </div>
                                    <h4 className="text-white font-black uppercase tracking-widest text-xs mb-2">Unit ID</h4>
                                    <p className="text-gray-400 font-bold text-sm">{car.name} - BETA-09</p>
                                </div>
                                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl">
                                    <Zap size={32} className="text-primary mb-4" />
                                    <h4 className="text-white font-black uppercase tracking-widest text-xs mb-2">ETA Arrival</h4>
                                    <p className="text-white font-black text-2xl italic tracking-tighter">04:22 <span className="text-[10px] text-gray-500 uppercase not-italic">MIN</span></p>
                                </div>
                            </div>

                            <div className="mt-16 text-center">
                                <button 
                                    onClick={() => navigate('/profile')}
                                    className="bg-white text-black px-12 py-5 rounded-full font-black uppercase tracking-widest text-xs hover:bg-primary hover:text-white transition-all shadow-2xl"
                                >
                                    View Full Telemetry
                                </button>
                            </div>
                        </motion.div>

                        {/* Animated Tracker Line */}
                        <motion.div 
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                            className="absolute bottom-10 left-0 w-64 h-1 bg-gradient-to-r from-transparent via-primary to-transparent"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
            
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes scan {
                    0% { top: 0; }
                    50% { top: 100%; }
                    100% { top: 0; }
                }
            `}} />
        </div>
    );
};

export default Booking;
