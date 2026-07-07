import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";

/* ===== COLOR PALETTE (CYBER BLUE DOMINANT) ===== */
const COLORS = [
  "#38bdf8", // cyber blue
  "#0ea5e9", // sky blue
  "#f65c5cff", // soft purple accent
  "#8fee22ff", // cyan highlight
];

/* ===== FLOATING CUBES ===== */
function FloatingCubes({ mouse }) {
  const group = useRef();

  useFrame(() => {
    if (!group.current) return;

    // base motion
    group.current.rotation.y += 0.001;
    group.current.rotation.x += 0.0006;

    // mouse influence
    group.current.rotation.y += mouse.current.x * 0.002;
    group.current.rotation.x += mouse.current.y * 0.002;
  });

  return (
    <group ref={group}>
      {Array.from({ length: 90 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            (Math.random() - 0.5) * 14,
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 14,
          ]}
        >
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial
            color={COLORS[i % COLORS.length]}
            metalness={0.7}
            roughness={0.22}
            emissive={COLORS[i % COLORS.length]}
            emissiveIntensity={0.18}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ===== CAMERA FOLLOWS MOUSE ===== */
function CameraController({ mouse }) {
  const { camera } = useThree();

  useFrame(() => {
    camera.position.x += (mouse.current.x * 2 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.current.y * 2 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ===== BACKGROUND WRAPPER ===== */
export default function AnimatedBackground() {
  const mouse = useRef({ x: 0, y: 0 });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
      }}
      onMouseMove={(e) => {
        mouse.current.x = e.clientX / window.innerWidth - 0.5;
        mouse.current.y = e.clientY / window.innerHeight - 0.5;
      }}
    >
      <Canvas camera={{ position: [0, 2, 10], fov: 55 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[6, 10, 6]} intensity={1.2} />
        <CameraController mouse={mouse} />
        <FloatingCubes mouse={mouse} />
      </Canvas>
    </div>
  );
}

