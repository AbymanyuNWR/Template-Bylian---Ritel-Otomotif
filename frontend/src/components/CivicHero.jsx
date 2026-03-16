import { motion } from 'framer-motion';
import civicImg from '../assets/images/civic-premium.png';

const CivicHero = () => {
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Ambient Background Glow */}
            <motion.div 
                animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3] 
                }}
                transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                }}
                className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full"
            />

            {/* Dynamic Shadow */}
            <motion.div 
                animate={{ 
                    scaleX: [0.8, 0.9, 0.8],
                    opacity: [0.2, 0.4, 0.2]
                }}
                transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[80%] h-8 bg-black/40 blur-2xl rounded-[100%]"
            />

            {/* The Civic Car */}
            <motion.div
                initial={{ x: 300, opacity: 0, filter: 'blur(20px)' }}
                animate={{ x: 0, opacity: 1, filter: 'blur(0px)' }}
                transition={{ 
                    type: "spring", 
                    stiffness: 50, 
                    damping: 20, 
                    delay: 0.5 
                }}
                className="relative z-10 w-full max-w-2xl"
            >
                <motion.img 
                    src={civicImg} 
                    alt="Honda Civic Type R Premium"
                    animate={{ 
                        y: [0, -20, 0],
                    }}
                    transition={{ 
                        duration: 3, 
                        repeat: Infinity, 
                        ease: "easeInOut" 
                    }}
                    className="w-full h-auto drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
                />

                {/* Internal Glow / Reflection Effect */}
                <motion.div 
                    animate={{ 
                        left: ['-100%', '200%'] 
                    }}
                    transition={{ 
                        duration: 3, 
                        repeat: Infinity, 
                        ease: "linear",
                        delay: 2
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none"
                />
            </motion.div>

            {/* Floating Technical HUD elements (Decorative) */}
            <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-1/4 right-0 bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-2xl hidden lg:block"
            >
                <div className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Status</div>
                <div className="text-xs font-bold text-white uppercase italic">Elite Grade</div>
            </motion.div>
        </div>
    );
};

export default CivicHero;
