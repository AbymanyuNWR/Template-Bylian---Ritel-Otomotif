import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Maximize2, Zap, Volume2, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const VirtualShowroom = ({ carName }) => {
    const [rotation, setRotation] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [engineActive, setEngineActive] = useState(false);

    const toggleEngine = () => {
        setEngineActive(!engineActive);
        if(!engineActive) {
            toast.success(`Engine Start: ${carName} V8 Active`, {
                icon: <Zap size={20} className="text-primary" />,
                style: { borderRadius: '20px', background: '#1a1a1a', color: '#fff', fontWeight: 900 }
            });
        }
    };

    return (
        <div className="relative w-full h-[500px] bg-gray-50 dark:bg-gray-900 rounded-[4rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xl group transition-all duration-700">
            <div className="absolute top-10 left-10 z-10">
                <h3 className="text-3xl font-black italic dark:text-white uppercase tracking-tighter">Showroom 360°</h3>
                <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-1">Immersive Experience: {carName}</p>
            </div>

            <div className="absolute top-10 right-10 z-10 flex space-x-2">
                <button 
                    onClick={toggleEngine}
                    className={`p-3 rounded-2xl shadow-xl transition-all haptic-glow ${engineActive ? 'bg-primary text-white animate-pulse' : 'bg-white dark:bg-gray-800 text-secondary'}`}
                >
                    <Volume2 size={18} />
                </button>
                <button className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:scale-110 transition-transform"><RotateCcw size={18} className="text-secondary" /></button>
                <button className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:scale-110 transition-transform"><Maximize2 size={18} className="text-secondary" /></button>
            </div>

            {/* Virtual Car Simulation */}
            <div className="w-full h-full flex items-center justify-center relative cursor-grab active:cursor-grabbing overflow-hidden">
                <motion.div
                    drag="x"
                    onDragStart={() => setIsDragging(true)}
                    onDragEnd={() => setIsDragging(false)}
                    onDrag={(e, info) => setRotation(prev => prev + info.delta.x)}
                    style={{ rotateY: rotation }}
                    animate={engineActive ? { y: [0, -2, 0] } : {}}
                    transition={{ duration: 0.1, repeat: Infinity }}
                    className="relative w-full max-w-2xl h-64 perspective-[1000px]"
                >
                    {/* Simulated 3D Body (CSS based for performance) */}
                    <div className="w-full h-full bg-gradient-to-r from-gray-200 via-white to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] flex items-center justify-center transform-style-3d">
                        <div className="text-64 font-black opacity-10 uppercase italic dark:text-white pointer-events-none select-none">BYLIAN</div>
                    </div>
                    
                    {/* Floating Detail Points */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute top-0 left-1/4 w-4 h-4 bg-primary rounded-full border-4 border-white dark:border-gray-900 shadow-xl"
                    >
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-2xl w-32 border border-gray-100 dark:border-gray-700">
                            <p className="text-[8px] font-black uppercase text-primary mb-1">Aerodynamics</p>
                            <p className="text-[10px] font-bold dark:text-white">Active Carbon Fiber Rear Wing</p>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Ground Reflection / Glow */}
                <div className={`absolute bottom-20 w-3/4 h-32 blur-[100px] rounded-full pointer-events-none transition-all duration-1000 ${engineActive ? 'bg-primary/40 scale-110' : 'bg-primary/20'}`}></div>
                
                {/* Sound Waves */}
                {engineActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <motion.div 
                            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
                            transition={{ duration: 0.8, repeat: Infinity }}
                            className="w-[450px] h-[450px] border border-primary/30 rounded-full"
                        />
                    </div>
                )}
            </div>

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex items-center space-x-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-xl px-6 py-3 rounded-full border border-white/20">
                <Activity size={16} className="text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-secondary">Swipe to Rotate Car</span>
            </div>
        </div>
    );
};

export default VirtualShowroom;
