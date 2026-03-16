import { Canvas } from '@react-three/fiber';
import { 
    OrbitControls, Environment, PerspectiveCamera, ContactShadows, SpotLight, Text
} from '@react-three/drei';
import { Suspense, useState, useRef } from 'react';
import { X, ShieldX, CheckCircle, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

const DamageCar = ({ markers, onAddMarker }) => {
    return (
        <group>
            {/* Main Body */}
            <mesh onClick={onAddMarker}>
                <boxGeometry args={[4, 0.8, 1.8]} />
                <meshStandardMaterial 
                    color="#f3f4f6" 
                    metalness={0.8}
                    roughness={0.2}
                />
            </mesh>

            {/* Cabin */}
            <mesh position={[0.2, 0.6, 0]} rotation={[0, 0, -0.1]} onClick={onAddMarker}>
                <boxGeometry args={[2, 0.6, 1.4]} />
                <meshStandardMaterial 
                    color="#000000" 
                    transparent 
                    opacity={0.8} 
                    metalness={1} 
                    roughness={0} 
                />
            </mesh>

            {/* Markers */}
            {markers.map((marker, idx) => (
                <group key={idx} position={marker.point}>
                    <mesh>
                        <sphereGeometry args={[0.08, 16, 16]} />
                        <meshBasicMaterial color="#ef4444" />
                    </mesh>
                    <Text
                        position={[0, 0.2, 0]}
                        fontSize={0.15}
                        color="#ef4444"
                        anchorX="center"
                        anchorY="middle"
                        outlineWidth={0.02}
                        outlineColor="#ffffff"
                    >
                        {`ID:${idx + 1}`}
                    </Text>
                </group>
            ))}
        </group>
    );
};

const DamageInspector = ({ onClose }) => {
    const [markers, setMarkers] = useState([]);

    const handleAddMarker = (e) => {
        e.stopPropagation();
        const { point } = e;
        setMarkers([...markers, { point: [point.x, point.y, point.z], severity: 'medium', desc: 'Exterior scratch' }]);
    };

    return (
        <div className="fixed inset-0 z-[99999] bg-gray-900/90 backdrop-blur-3xl flex items-center justify-center p-6">
            <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 50 }}
                className="w-full max-w-6xl h-[80vh] bg-white dark:bg-gray-950 rounded-[3rem] overflow-hidden flex flex-col md:flex-row shadow-2xl border border-gray-100 dark:border-gray-800"
            >
                {/* 3D Viewport */}
                <div className="w-full md:w-2/3 h-1/2 md:h-full bg-gray-100 dark:bg-gray-900 relative cursor-crosshair">
                    <Canvas shadows dpr={[1, 2]}>
                        <PerspectiveCamera makeDefault position={[5, 4, 5]} fov={40} />
                        
                        <Suspense fallback={null}>
                            <DamageCar markers={markers} onAddMarker={handleAddMarker} />
                            <Environment preset="city" />
                            <ContactShadows position={[0, -0.4, 0]} opacity={0.4} scale={20} blur={2.5} far={2} />
                        </Suspense>

                        <ambientLight intensity={0.5} />
                        <SpotLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
                        <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2 + 0.1} minPolarAngle={0} />
                    </Canvas>

                    <div className="absolute top-6 left-6 pointer-events-none">
                        <h3 className="bg-black/80 backdrop-blur-md text-white font-black italic uppercase tracking-tighter px-4 py-2 rounded-xl text-sm flex items-center border border-white/10">
                            <Navigation size={14} className="mr-2 text-primary" /> WebGL Inspection Node
                        </h3>
                        <p className="text-[10px] text-gray-500 font-bold mt-2 ml-2 uppercase tracking-widest">Click on model to log damage points.</p>
                    </div>
                </div>

                {/* Sidebar Controls */}
                <div className="w-full md:w-1/3 h-1/2 md:h-full bg-white dark:bg-gray-950 p-8 flex flex-col pt-12 md:pt-8 relative overflow-y-auto border-l border-gray-100 dark:border-gray-800">
                    <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 bg-gray-100 dark:bg-gray-900 rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-500">
                        <X size={20} />
                    </button>

                    <div className="mb-8">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Damage Log</h2>
                        <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Post-Rental Verification AI</p>
                    </div>

                    <div className="flex-grow space-y-4">
                        {markers.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                                <ShieldX size={48} className="mb-4" />
                                <p className="text-sm font-black uppercase tracking-widest">Unit pristine.</p>
                                <p className="text-[10px] font-bold">No structural damage detected.</p>
                            </div>
                        ) : (
                            markers.map((marker, idx) => (
                                <motion.div 
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={idx} 
                                    className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-red-100 dark:border-red-900/30"
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Point ID: {idx + 1}</span>
                                        <span className="text-red-500 font-black text-xs">High Priority</span>
                                    </div>
                                    <p className="text-xs font-bold text-gray-600 dark:text-gray-400">Coordinates: {marker.point[0].toFixed(2)}, {marker.point[1].toFixed(2)}, {marker.point[2].toFixed(2)}</p>
                                </motion.div>
                            ))
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 space-y-3">
                        <button onClick={() => setMarkers([])} className="w-full py-4 rounded-xl border-2 border-gray-200 dark:border-gray-800 text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                            Clear Registry
                        </button>
                        <button className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl flex justify-center items-center ${markers.length > 0 ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30 text-white' : 'bg-primary hover:bg-blue-600 shadow-primary/30 text-white'}`}>
                            <CheckCircle size={16} className="mr-2" />
                            {markers.length > 0 ? 'Submit Damage Report' : 'Verify Unit Status'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default DamageInspector;
