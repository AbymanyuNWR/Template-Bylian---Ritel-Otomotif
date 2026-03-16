import { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
    Environment, Float, PerspectiveCamera, 
    ContactShadows, SpotLight, MeshReflectorMaterial,
    Text, PresentationControls, Html, useProgress
} from '@react-three/drei';
import * as THREE from 'three';

const CivicRSModel = ({ mouse }) => {
    const groupRef = useRef();
    const bodyRef = useRef();
    const wheelsRef = useRef([]);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        
        // Advanced Interactive Mouse Tracking
        // x moves -> rotation.y (belok) + rotation.z (miring)
        // y moves -> rotation.x (mendongak)
        const targetRotationY = mouse.current[0] * 0.4;
        const targetRotationX = -mouse.current[1] * 0.2;
        const targetRotationZ = -mouse.current[0] * 0.1;

        if (groupRef.current) {
            // Smooth interpolation (lerping) for 60FPS feel
            groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY, 0.05);
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 0.05);
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotationZ, 0.05);
            
            // Subtle floating vibration
            groupRef.current.position.y = Math.sin(t * 2) * 0.03;
        }

        // Spin wheels based on a virtual speed
        wheelsRef.current.forEach((wheel, i) => {
            if (wheel) wheel.rotation.x += 0.15;
        });
    });

    return (
        <group ref={groupRef} position={[0, 0, 0]}>
            {/* Main Body - Detailed Civic RS Silhouette */}
            <mesh ref={bodyRef} castShadow receiveShadow>
                <boxGeometry args={[4.8, 0.5, 2]} />
                <meshStandardMaterial 
                    color="#0a0a0a" 
                    metalness={1} 
                    roughness={0.15} 
                    envMapIntensity={1.5}
                />
            </mesh>
            
            {/* Greenhouse / Cabin Area */}
            <mesh position={[-0.3, 0.5, 0]} castShadow>
                <boxGeometry args={[2.8, 0.6, 1.7]} />
                <meshStandardMaterial 
                    color="#111111" 
                    metalness={1} 
                    roughness={0.05}
                />
            </mesh>

            {/* Tinted Windows */}
            <mesh position={[0.2, 0.6, 0]}>
                <boxGeometry args={[2, 0.5, 1.65]} />
                <meshStandardMaterial 
                    color="#3B82F6" 
                    transparent 
                    opacity={0.7} 
                    metalness={1} 
                    roughness={0}
                    emissive="#3B82F6"
                    emissiveIntensity={0.3}
                />
            </mesh>

            {/* Front RS Grille & Facelift Detail */}
            <mesh position={[2.41, -0.05, 0]}>
                <boxGeometry args={[0.05, 0.35, 1.8]} />
                <meshStandardMaterial color="#000" metalness={1} roughness={1} />
                {/* Logo Garnish */}
                <mesh position={[0.03, 0.05, 0]}>
                    <boxGeometry args={[0.01, 0.05, 0.2]} />
                    <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
                </mesh>
            </mesh>

            {/* Quad Headlights (Facelift Design) */}
            <group position={[2.3, 0.1, 0]}>
                <mesh position={[0, 0, 0.75]}>
                    <boxGeometry args={[0.2, 0.15, 0.4]} />
                    <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={10} />
                </mesh>
                <mesh position={[0, 0, -0.75]}>
                    <boxGeometry args={[0.2, 0.15, 0.4]} />
                    <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={10} />
                </mesh>
            </group>

            {/* RS Rear Spoiler */}
            <mesh position={[-2.2, 0.35, 0]} rotation={[0.1, 0, 0]}>
                <boxGeometry args={[0.5, 0.05, 1.8]} />
                <meshStandardMaterial color="#000" metalness={1} roughness={0.2} />
            </mesh>

            {/* Performance Wheels & Dynamic Rims */}
            {[
                [1.6, -0.25, 1], [1.6, -0.25, -1],
                [-1.6, -0.25, 1], [-1.6, -0.25, -1]
            ].map((pos, i) => (
                <group key={i} position={pos} ref={el => wheelsRef.current[i] = el}>
                    <mesh rotation={[0, 0, 0]} castShadow>
                        <cylinderGeometry args={[0.45, 0.45, 0.35, 32]} />
                        <meshStandardMaterial color="#111" metalness={0.4} roughness={0.8} />
                    </mesh>
                    {/* Diamond Cut Rim Detail */}
                    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, pos[2] > 0 ? 0.18 : -0.18]}>
                        <torusGeometry args={[0.3, 0.04, 16, 32]} />
                        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={4} />
                    </mesh>
                </group>
            ))}

            {/* RS Underglow (Neural Aura) */}
            <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[5, 2.5]} />
                <meshStandardMaterial 
                    color="#3B82F6" 
                    transparent 
                    opacity={0.4} 
                    emissive="#3B82F6"
                    emissiveIntensity={6}
                />
            </mesh>
        </group>
    );
};

// Dynamic Mouse-following Light source
const MouseLight = ({ mouse }) => {
    const light = useRef();
    useFrame((state) => {
        if (!light.current) return;
        // Follow mouse cursor in 3D space
        light.current.position.x = mouse.current[0] * 5;
        light.current.position.y = mouse.current[1] * 3 + 2;
    });
    return <pointLight ref={light} intensity={10} color="#3B82F6" distance={10} decay={2} />;
};

const Loader = () => {
    const { progress } = useProgress();
    return (
        <Html center>
            <div className="flex flex-col items-center justify-center">
                <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-primary transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.8)]" 
                        style={{ width: `${progress}%` }} 
                    />
                </div>
                <p className="mt-4 text-[10px] font-black text-primary uppercase tracking-[0.3em] animate-pulse">
                    Initializing Neural 3D Engine...
                </p>
            </div>
        </Html>
    );
};

const NeuralRings = () => (
    <group position={[0, -0.9, 0]}>
        {[1, 1.5, 2.2].map((dist, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[dist, dist + 0.02, 64]} />
                <meshStandardMaterial 
                    color="#3B82F6" 
                    transparent 
                    opacity={0.3 / (i + 1)} 
                    emissive="#3B82F6" 
                    emissiveIntensity={2} 
                />
            </mesh>
        ))}
    </group>
);

const Civic3DHero = () => {
    const mouse = useRef([0, 0]);

    const handleMouseMove = (e) => {
        // Normalize mouse coordinates to [-1, 1]
        mouse.current = [
            (e.clientX / window.innerWidth) * 2 - 1,
            -(e.clientY / window.innerHeight) * 2 + 1
        ];
    };

    return (
        <div 
            className="w-full h-full min-h-[600px] cursor-crosshair relative"
            onMouseMove={handleMouseMove}
        >
            <Canvas 
                shadows 
                dpr={[1, 2]} 
                gl={{ 
                    antialias: true,
                    alpha: true,
                    powerPreference: "high-performance"
                }}
                style={{ width: '100%', height: '100%' }}
            >
                <PerspectiveCamera makeDefault position={[5, 2, 8]} fov={40} />
                
                <Suspense fallback={<Loader />}>
                    <PresentationControls
                        global
                        config={{ mass: 2, tension: 500 }}
                        snap={{ mass: 4, tension: 1500 }}
                        rotation={[0, 0.5, 0]}
                        polar={[-Math.PI / 6, Math.PI / 6]}
                        azimuth={[-Math.PI / 4, Math.PI / 4]}
                    >
                        <CivicRSModel mouse={mouse} />
                        <NeuralRings />
                    </PresentationControls>


                    <Environment preset="city" intensity={0.5} />
                    
                    {/* Interactive Flashlight Effect */}
                    <MouseLight mouse={mouse} />
                    
                    {/* Premium Reflective Floor with higher contrast */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
                        <circleGeometry args={[20, 64]} />
                        <MeshReflectorMaterial
                           blur={[400, 200]}
                           resolution={1024}
                           mixBlur={1}
                           mixStrength={60}
                           roughness={1}
                           depthScale={1.5}
                           minDepthThreshold={0.4}
                           maxDepthThreshold={1.4}
                           color="#0a0a0a"
                           metalness={0.8}
                        />
                    </mesh>

                    <ContactShadows 
                        position={[0, -0.99, 0]} 
                        opacity={0.6} 
                        scale={12} 
                        blur={2.5} 
                        far={1.5} 
                    />
                </Suspense>

                {/* Technical Lighting Setup - Enhanced */}
                <ambientLight intensity={0.4} />
                <SpotLight 
                    position={[10, 10, 10]} 
                    angle={0.3} 
                    penumbra={1} 
                    intensity={5} 
                    castShadow 
                    color="#3B82F6"
                />
                <SpotLight 
                    position={[-10, 5, 5]} 
                    angle={0.3} 
                    penumbra={1} 
                    intensity={3} 
                    color="#ffffff"
                />
                <pointLight position={[0, 3, 0]} intensity={2} color="#3B82F6" />

                {/* Floating HUD Labels in 3D Space */}
                <Text
                    position={[4, 1.5, 0]}
                    fontSize={0.2}
                    color="#3B82F6"
                    font="/fonts/Outfit-Bold.ttf" // Fallback to sans
                    anchorX="center"
                    anchorY="middle"
                >
                    CIVIC RS 2026
                </Text>
            </Canvas>

            {/* Screen Space HUD Overlay */}
            <div className="absolute top-1/2 right-10 -translate-y-1/2 pointer-events-none hidden lg:block">
               <div className="space-y-4 border-l-2 border-primary/20 pl-6 py-4 backdrop-blur-sm">
                  <div className="group">
                     <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest">Tracking</p>
                     <p className="text-xl font-bold text-white italic">ACTIVE</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest">Aura Depth</p>
                     <p className="text-xl font-bold text-white italic tracking-tighter shadow-primary/50">2160p (2K)</p>
                  </div>
               </div>
            </div>
        </div>
    );
};

export default Civic3DHero;
