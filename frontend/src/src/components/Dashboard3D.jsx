import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";

function Bubble({ item, pointer }) {
  const mesh = useRef(null);
  const material = useRef(null);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    const ease = Math.min(1, delta * 1.6);
    mesh.current.position.x += (item.position[0] + pointer.current.x * item.parallax - mesh.current.position.x) * ease;
    mesh.current.position.y += (item.position[1] + Math.sin(t * item.speed + item.phase) * item.float + pointer.current.y * item.parallax * 0.65 - mesh.current.position.y) * ease;
    mesh.current.rotation.x += (item.rotation[0] + Math.sin(t * 0.22 + item.phase) * 0.12 - mesh.current.rotation.x) * ease;
    mesh.current.rotation.y += (item.rotation[1] + Math.cos(t * 0.2 + item.phase) * 0.12 - mesh.current.rotation.y) * ease;
    if (material.current) material.current.opacity = item.opacity + Math.sin(t * 0.7 + item.phase) * 0.025;
  });

  return (
    <Float speed={0.45} rotationIntensity={0.08} floatIntensity={0.08}>
      <mesh ref={mesh} position={item.position} scale={item.size}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshPhysicalMaterial
          ref={material}
          color={item.tint}
          roughness={0.08}
          metalness={0.18}
          transmission={0.72}
          thickness={0.8}
          ior={1.28}
          transparent
          opacity={item.opacity}
          clearcoat={1}
          clearcoatRoughness={0.08}
          depthWrite={false}
        />
      </mesh>
    </Float>
  );
}

function BubbleScene({ pointer }) {
  const items = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const column = i % 7;
    const row = Math.floor(i / 7);
    const x = (column - 3) * 1.9 + Math.sin(i * 2.7) * 0.5;
    const y = (1.8 - row) * 1.45 + Math.cos(i * 1.9) * 0.35;
    return {
      position: [x, y, -1.5 - (i % 6) * 0.85],
      size: 0.16 + ((i * 13) % 7) * 0.075,
      speed: 0.22 + (i % 5) * 0.075,
      phase: i * 0.91,
      float: 0.12 + (i % 4) * 0.035,
      parallax: 0.08 + (i % 4) * 0.035,
      opacity: 0.13 + (i % 4) * 0.035,
      tint: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#cbd5e1" : "#9ca3af",
      rotation: [i * 0.13, i * 0.17],
    };
  }), []);

  return (
    <>
      <ambientLight intensity={1.45} />
      <pointLight position={[-5, 5, 5]} intensity={18} color="#ffffff" />
      <pointLight position={[5, -3, 3]} intensity={10} color="#cbd5e1" />
      {items.map((item, index) => <Bubble key={index} item={item} pointer={pointer} />)}
    </>
  );
}

export default function Dashboard3D() {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (0.5 - event.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="dashboard-3d-background bubble-3d-background" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 52 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor("#08090b", 0)}
      >
        <BubbleScene pointer={pointer} />
      </Canvas>
    </div>
  );
}
