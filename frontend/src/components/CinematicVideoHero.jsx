import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Cpu, Gauge, Zap, ShieldCheck } from 'lucide-react';

const CinematicVideoHero = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end start"]
    });

    const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    // High-quality cinematic car video (Pexels / Mixkit / Similar)
    const videoUrl = "https://assets.mixkit.io/videos/download/mixkit-car-driving-through-the-city-at-night-17631-medium.mp4";

    return (
        <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden bg-black">
            {/* The Video Background */}
            <motion.div style={{ y }} className="absolute inset-0 w-full h-full scale-110">
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover opacity-60 contrast-125 brightness-75 scale-105"
                >
                    <source src={videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            </motion.div>

            {/* Cinematic Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950/60 via-transparent to-gray-950/20" />

            {/* Dimensional HUD Elements (Animated) */}
            <div className="absolute inset-0 z-20 pointer-events-none">
                <div className="max-w-7xl mx-auto px-4 h-full relative">
                    
                    {/* Bottom Right HUD - Technical Specs */}
                    <motion.div 
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1, duration: 1 }}
                        className="absolute bottom-24 right-10 bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-[2rem] hidden lg:block"
                    >
                        <div className="space-y-4">
                            <HUDItem icon={Gauge} label="Power" value="450 HP" />
                            <HUDItem icon={Zap} label="Response" value="Instant" />
                            <HUDItem icon={ShieldCheck} label="Grade" value="Elite" />
                        </div>
                    </motion.div>

                    {/* Top Right HUD - Real-time Status */}
                    <motion.div 
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-24 right-10 bg-primary/10 backdrop-blur-md px-4 py-2 rounded-full border border-primary/20 flex items-center space-x-3"
                    >
                        <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                        <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Neural Sync Active</span>
                    </motion.div>

                    {/* Center Floating "Aether" Ring */}
                    <motion.div 
                        animate={{ 
                            rotate: 360,
                            scale: [1, 1.05, 1]
                        }}
                        transition={{ 
                            rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                            scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                        }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-primary/10 opacity-20 pointer-events-none"
                        style={{ borderDasharray: "10 20" }}
                    />
                </div>
            </div>

            {/* Scanline Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
        </div>
    );
};

const HUDItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-center space-x-4">
        <div className="p-2 rounded-xl bg-primary/20 text-primary">
            <Icon size={18} />
        </div>
        <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{label}</p>
            <p className="text-sm font-bold text-white uppercase italic">{value}</p>
        </div>
    </div>
);

export default CinematicVideoHero;
