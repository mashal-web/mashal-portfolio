import { Float, MeshDistortMaterial, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useRef } from "react";
import * as THREE from "three";

function Core() {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.08;
    }
    if (shell.current) shell.current.rotation.z -= delta * 0.08;
  });
  return (
    <group ref={group}>
      <Float speed={1.15} rotationIntensity={0.12} floatIntensity={0.32}>
        <mesh>
          <icosahedronGeometry args={[1.08, 5]} />
          <MeshDistortMaterial color="#d9e5f2" roughness={0.12} metalness={0.92} distort={0.16} speed={1.4} />
        </mesh>
        <mesh ref={shell} scale={1.28}>
          <icosahedronGeometry args={[1, 2]} />
          <meshBasicMaterial color="#91baff" wireframe transparent opacity={0.22} />
        </mesh>
        <mesh scale={1.52}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshBasicMaterial color="#78aaff" wireframe transparent opacity={0.035} />
        </mesh>
      </Float>
      {[1.9, 2.35, 2.8].map((radius, index) => (
        <mesh key={radius} rotation={[0.72 + index * 0.42, index * 0.7, 0.18]}>
          <torusGeometry args={[radius, 0.006, 8, 180]} />
          <meshBasicMaterial color={index === 1 ? "#d4e5ff" : "#628dcb"} transparent opacity={0.46 - index * 0.08} />
        </mesh>
      ))}
    </group>
  );
}

function Architecture() {
  return (
    <group position={[0, -2.55, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <circleGeometry args={[8, 96]} />
        <meshStandardMaterial color="#11151d" metalness={0.7} roughness={0.42} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <ringGeometry args={[3.05, 3.08, 128]} />
        <meshBasicMaterial color="#739bd0" transparent opacity={0.65} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const radius = 4.3;
        return (
          <mesh key={i} position={[Math.cos(angle) * radius, 0.62, Math.sin(angle) * radius]}>
            <boxGeometry args={[0.08, 1.35 + (i % 3) * 0.35, 0.08]} />
            <meshStandardMaterial color="#7d9fc8" metalness={0.85} roughness={0.25} emissive="#172b47" emissiveIntensity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function World() {
  return (
    <Canvas
      camera={{ position: [0, 0.45, 8.8], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}
    >
      <color attach="background" args={["#080a10"]} />
      <fog attach="fog" args={["#080a10", 10, 22]} />
      <ambientLight intensity={0.48} />
      <pointLight position={[3, 4, 4]} intensity={32} color="#a8c9ff" distance={18} />
      <pointLight position={[-4, -1, 2]} intensity={18} color="#476eaa" distance={14} />
      <spotLight position={[0, 7, -2]} intensity={45} angle={0.5} penumbra={0.7} />
      <Stars radius={70} depth={38} count={1100} factor={2.2} saturation={0.1} fade speed={0.18} />
      <Architecture />
      <Core />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.62} luminanceThreshold={0.72} luminanceSmoothing={0.22} mipmapBlur />
        <Vignette offset={0.24} darkness={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
