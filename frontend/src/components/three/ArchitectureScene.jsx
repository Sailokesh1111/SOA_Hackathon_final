import React, { useRef, Suspense, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import { Network } from 'lucide-react';

const MicroservicesGraph = () => {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      const t = performance.now() * 0.001;
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* API Gateway (Center) - Deep Slate with Rose Remedy Accent */}
      <group position={[0, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.7, 0.95, 0.5]} />
          <meshStandardMaterial color="#1E293B" roughness={0.25} metalness={0.4} />
        </mesh>
        <Text
          position={[0, 0.12, 0.28]}
          fontSize={0.17}
          color="#FFE5EC"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          API GATEWAY
        </Text>
        <Text
          position={[0, -0.16, 0.28]}
          fontSize={0.12}
          color="#FADADD"
          anchorX="center"
          anchorY="middle"
        >
          Port :8080
        </Text>
      </group>

      {/* Downstream Service 1: User Service - Rose Remedy Rose #FADADD / #D45D79 */}
      <group position={[-2.4, 1.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.7, 0.4]} />
          <meshStandardMaterial color="#D45D79" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.08, 0.22]}
          fontSize={0.14}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          USER SERVICE
        </Text>
        <Text
          position={[0, -0.14, 0.22]}
          fontSize={0.11}
          color="#FFE5EC"
          anchorX="center"
          anchorY="middle"
        >
          Port :8081
        </Text>
      </group>

      {/* Downstream Service 2: Menu Service - Rose Remedy Mint #C9E4DE */}
      <group position={[2.4, 1.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.7, 0.4]} />
          <meshStandardMaterial color="#388677" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.08, 0.22]}
          fontSize={0.14}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          MENU SERVICE
        </Text>
        <Text
          position={[0, -0.14, 0.22]}
          fontSize={0.11}
          color="#C9E4DE"
          anchorX="center"
          anchorY="middle"
        >
          Port :8082
        </Text>
      </group>

      {/* Downstream Service 3: Order Service - Rose Remedy Sage #E2F0CB */}
      <group position={[2.4, -1.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.7, 0.4]} />
          <meshStandardMaterial color="#5B8C3E" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.08, 0.22]}
          fontSize={0.14}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          ORDER SERVICE
        </Text>
        <Text
          position={[0, -0.14, 0.22]}
          fontSize={0.11}
          color="#E2F0CB"
          anchorX="center"
          anchorY="middle"
        >
          Port :8083
        </Text>
      </group>

      {/* Discovery: Eureka Registry - Rose Remedy Blush #FFE5EC */}
      <group position={[-2.4, -1.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.7, 0.4]} />
          <meshStandardMaterial color="#B84763" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.08, 0.22]}
          fontSize={0.14}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          EUREKA REGISTRY
        </Text>
        <Text
          position={[0, -0.14, 0.22]}
          fontSize={0.11}
          color="#FADADD"
          anchorX="center"
          anchorY="middle"
        >
          Port :8761
        </Text>
      </group>
    </group>
  );
};

class ArchErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#FFE5EC]/40 rounded-2xl border border-[#FADADD]">
          <div className="w-12 h-12 rounded-full bg-[#FFE5EC] text-[#D45D79] flex items-center justify-center mb-2">
            <Network className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">SOA Microservices Cluster</p>
          <p className="text-xs text-slate-500">API Gateway :8080 Routing User, Menu & Order Services</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const ArchitectureScene = ({ className = 'h-72 w-full' }) => {
  return (
    <div className={`relative ${className}`}>
      <ArchErrorBoundary>
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#D45D79] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <Canvas
            camera={{ position: [0, 0, 5.2], fov: 48 }}
            className="w-full h-full"
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={1.2} />
            <directionalLight position={[4, 5, 4]} intensity={1.3} />
            <pointLight position={[-3, -3, 2]} intensity={0.4} color="#C9E4DE" />
            <pointLight position={[3, 3, 2]} intensity={0.4} color="#FADADD" />
            <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.3}>
              <MicroservicesGraph />
            </Float>
          </Canvas>
        </Suspense>
      </ArchErrorBoundary>
    </div>
  );
};

export default ArchitectureScene;
