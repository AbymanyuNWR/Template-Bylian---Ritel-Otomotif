import { useEffect, useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, MeshDistortMaterial } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const DataTunnel = () => {
    const pointsRef = useRef();
    
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (pointsRef.current) {
            pointsRef.current.rotation.z = t * 0.1;
            pointsRef.current.position.z = (t * 25) % 50;
        }
    });

    return (
        <group ref={pointsRef}>
            {Array.from({ length: 100 }).map((_, i) => (
                <mesh key={i} position={[(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, -i * 0.5]}>
                    <boxGeometry args={[0.02, 0.02, 2]} />
                    <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={5} />
                </mesh>
            ))}
        </group>
    );
};

const AetherCore = () => {
    const meshRef = useRef();
    
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (meshRef.current) {
            meshRef.current.rotation.x = Math.sin(t) * 0.5;
            meshRef.current.rotation.y = Math.cos(t) * 0.5;
        }
    });

    return (
        <Float speed={5} rotationIntensity={2} floatIntensity={2}>
            <mesh ref={meshRef}>
                <octahedronGeometry args={[1, 0]} />
                <MeshDistortMaterial 
                    color="#3B82F6" 
                    speed={5} 
                    distort={0.6} 
                    radius={1}
                    emissive="#2563eb"
                    emissiveIntensity={2}
                />
            </mesh>
        </Float>
    );
};

const CinematicIntro = ({ onComplete }) => {
    const [phase, setPhase] = useState(0);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const timer1 = setTimeout(() => setPhase(1), 2000);
        const timer2 = setTimeout(() => setPhase(2), 5000);
        const timer3 = setTimeout(() => {
            if (onComplete) onComplete();
        }, 8000);
        
        return () => { 
            clearTimeout(timer1); 
            clearTimeout(timer2); 
            clearTimeout(timer3); 
        };
    }, [onComplete]);

    if (hasError) {
        if (onComplete) onComplete();
        return null;
    }

    return (
        <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-[9999] bg-black overflow-hidden flex items-center justify-center"
        >
            <Canvas
                gl={{ 
                    antialias: true,
                    alpha: true,
                    powerPreference: "high-performance"
                }}
                onCreated={() => {
                    // Canvas created successfully
                }}
            >
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
                <color attach="background" args={['#000']} />
                
                <Suspense fallback={null}>
                    {phase === 1 && <DataTunnel />}
                    {phase >= 2 && <AetherCore />}
                    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                </Suspense>

                <ambientLight intensity={0.2} />
                <pointLight position={[10, 10, 10]} intensity={2} color="#3B82F6" />
            </Canvas>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    {phase === 0 && (
                        <motion.h2 
                            key="p0"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.2 }}
                            className="text-white text-5xl font-black italic tracking-[0.5em] uppercase"
                        >
                            Synchronizing
                        </motion.h2>
                    )}
                    {phase === 1 && (
                        <motion.h2 
                            key="p1"
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 50 }}
                            className="text-primary text-4xl font-black italic tracking-widest uppercase"
                        >
                            Neural Transit
                        </motion.h2>
                    )}
                    {phase === 2 && (
                        <motion.div 
                            key="p2"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center"
                        >
                            <h1 className="text-white text-7xl font-black italic tracking-tighter uppercase mb-2">ByLian</h1>
                            <p className="text-primary font-black tracking-[1em] uppercase text-xs">Aether Frontier</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-64 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 8, ease: "linear" }}
                    className="h-full bg-primary"
                />
            </div>
        </motion.div>
    );
};

export default CinematicIntro;
