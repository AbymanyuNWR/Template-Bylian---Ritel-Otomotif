import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, TrendingUp, User } from 'lucide-react';

const activities = [
    { user: 'Andi', action: 'menyewa', item: 'BMW M4', location: 'Jakarta' },
    { user: 'Siska', action: 'membooking', item: 'Mercedes S-Class', location: 'Surabaya' },
    { user: 'Budi', action: 'menyewa', item: 'Porsche 911', location: 'Bali' },
    { user: 'Maya', action: 'menyewa', item: 'Tesla Model 3', location: 'Bandung' },
    { user: 'Reza', action: 'membooking', item: 'Ferrari F8', location: 'Jakarta' }
];

const SocialProof = () => {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setIsVisible(true);
            setCurrentIdx((prev) => (prev + 1) % activities.length);
            
            setTimeout(() => {
                setIsVisible(false);
            }, 5000); // Show for 5 seconds

        }, 15000); // Every 15 seconds

        return () => clearInterval(timer);
    }, []);

    const act = activities[currentIdx];

    return (
        <div className="fixed bottom-10 left-10 z-[1000] pointer-events-none">
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ x: -100, opacity: 0, scale: 0.8 }}
                        animate={{ x: 0, opacity: 1, scale: 1 }}
                        exit={{ x: -100, opacity: 0, scale: 0.8 }}
                        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800 p-4 rounded-3xl shadow-2xl flex items-center space-x-4 max-w-sm"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <ShoppingBag size={20} className="text-primary" />
                        </div>
                        <div className="pr-4">
                            <p className="text-[10px] font-black uppercase text-secondary tracking-widest mb-0.5">Aktivitas Terbaru</p>
                            <p className="text-xs font-bold dark:text-gray-200">
                                <span className="text-primary font-black uppercase italic">{act.user}</span> baru saja {act.action} <span className="text-gray-900 dark:text-white underline decoration-primary/30 decoration-2">{act.item}</span> di {act.location}
                            </p>
                        </div>
                        <div className="absolute -top-1 -right-1">
                            <div className="relative">
                                <div className="absolute inset-0 bg-success rounded-full animate-ping opacity-75"></div>
                                <div className="h-2 w-2 bg-success rounded-full relative"></div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SocialProof;
