import { Canvas, useFrame } from '@react-three/fiber';
import { 
    useGLTF, OrbitControls, Environment, Float, 
    PerspectiveCamera, ContactShadows, SpotLight,
    MeshDistortMaterial, MeshWobbleMaterial
} from '@react-three/drei';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

const LuxuryCar = () => {
    const bodyRef = useRef();
    const wheelsRef = useRef([]);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (bodyRef.current) {
            bodyRef.current.position.y = Math.sin(t * 1.5) * 0.05;
            bodyRef.current.rotation.z = Math.sin(t) * 0.02;
        }
        // Rotate wheels
        wheelsRef.current.forEach(wheel => {
            if (wheel) wheel.rotation.x += 0.1;
        });
    });

    return (
        <group>
            {/* Main Chassis */}
            <mesh ref={bodyRef} castShadow>
                <boxGeometry args={[4.5, 0.4, 2]} />
                <meshStandardMaterial 
                    color="#0a0a0a" 
                    metalness={1} 
                    roughness={0.1} 
                    envMapIntensity={2}
                />
            </mesh>

            {/* Upper Body (Cockpit) */}
            <mesh position={[-0.2, 0.35, 0]} castShadow>
                <boxGeometry args={[2.5, 0.5, 1.6]} />
                <meshStandardMaterial 
                    color="#111111" 
                    metalness={1} 
                    roughness={0.05}
                />
            </mesh>

            {/* Windows / Glass */}
            <mesh position={[0.2, 0.45, 0]}>
                <boxGeometry args={[1.8, 0.4, 1.55]} />
                <meshStandardMaterial 
                    color="#3B82F6" 
                    transparent 
                    opacity={0.6} 
                    metalness={1} 
                    roughness={0}
                    emissive="#3B82F6"
                    emissiveIntensity={0.5}
                />
            </mesh>

            {/* Front Headlights */}
            <group position={[2.2, 0, 0]}>
                <mesh position={[0, 0, 0.7]}>
                    <boxGeometry args={[0.1, 0.2, 0.4]} />
                    <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={5} />
                </mesh>
                <mesh position={[0, 0, -0.7]}>
                    <boxGeometry args={[0.1, 0.2, 0.4]} />
                    <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={5} />
                </mesh>
            </group>

            {/* Rear Taillights */}
            <group position={[-2.25, 0, 0]}>
                <mesh position={[0, 0.1, 0.7]}>
                    <boxGeometry args={[0.1, 0.1, 0.5]} />
                    <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={5} />
                </mesh>
                <mesh position={[0, 0.1, -0.7]}>
                    <boxGeometry args={[0.1, 0.1, 0.5]} />
                    <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={5} />
                </mesh>
            </group>

            {/* Wheels */}
            {[
                [1.5, -0.2, 0.9], [1.5, -0.2, -0.9],
                [-1.5, -0.2, 0.9], [-1.5, -0.2, -0.9]
            ].map((pos, i) => (
                <mesh 
                    key={i} 
                    position={pos} 
                    rotation={[0, 0, 0]} 
                    ref={el => wheelsRef.current[i] = el}
                    castShadow
                >
                    <cylinderGeometry args={[0.4, 0.4, 0.3, 32]} />
                    <meshStandardMaterial color="#111" metalness={0.5} roughness={0.8} />
                    {/* Wheel Rim Detail */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.25, 0.05, 16, 32]} />
                        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={2} />
                    </mesh>
                </mesh>
            ))}

            {/* Ground Glow (Underglow) */}
            <mesh position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4, 2]} />
                <meshStandardMaterial 
                    color="#3B82F6" 
                    transparent 
                    opacity={0.3} 
                    emissive="#3B82F6"
                    emissiveIntensity={4}
                />
            </mesh>
        </group>
    );
};

const ThreeHero = () => {
    return (
        <div className="w-full h-full min-h-[600px] cursor-grab active:cursor-grabbing">
            <Canvas shadows dpr={[1, 2]} gl={{ 
                antialias: true,
                alpha: true,
                powerPreference: "high-performance"
            }}>
                <PerspectiveCamera makeDefault position={[6, 3, 6]} fov={40} />
                
                <Suspense fallback={null}>
                    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                        <LuxuryCar />
                    </Float>

                    <Environment preset="night" />
                    
                    {/* Reflective Ground */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
                        <planeGeometry args={[50, 50]} />
                        <meshStandardMaterial 
                            color="#050505"
                            metalness={0.9}
                            roughness={0.1}
                        />
                    </mesh>

                    <ContactShadows 
                        position={[0, -0.99, 0]} 
                        opacity={0.6} 
                        scale={20} 
                        blur={2.5} 
                        far={2} 
                    />
                </Suspense>

                {/* Dramatic Lighting */}
                <ambientLight intensity={0.1} />
                <SpotLight 
                    position={[10, 10, 10]} 
                    angle={0.15} 
                    penumbra={1} 
                    intensity={2} 
                    castShadow 
                    color="#3B82F6"
                />
                <SpotLight 
                    position={[-10, 5, -10]} 
                    angle={0.15} 
                    penumbra={1} 
                    intensity={1} 
                    color="#ffffff"
                />

                <OrbitControls 
                    enableZoom={false} 
                    maxPolarAngle={Math.PI / 2} 
                    minPolarAngle={Math.PI / 3}
                    autoRotate
                    autoRotateSpeed={0.5}
                />
            </Canvas>
        </div>
    );
};

export default ThreeHero;
