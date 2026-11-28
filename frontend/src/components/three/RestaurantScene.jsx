import React, { Suspense, Component } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, ContactShadows } from '@react-three/drei';
import FoodMesh from './FloatingFood';
import { Utensils } from 'lucide-react';

class ThreeErrorBoundary extends Component {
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
          <div className="w-16 h-16 rounded-full bg-[#FFE5EC] text-[#D45D79] flex items-center justify-center mb-3 shadow-xs">
            <Utensils className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-slate-800">BistroFlow Kitchen Ops</p>
          <p className="text-xs text-slate-500 mt-1">High-performance dining execution</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const RestaurantScene = ({ className = 'h-64 w-full' }) => {
  return (
    <div className={`relative ${className}`}>
      <ThreeErrorBoundary>
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#D45D79] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <Canvas
            camera={{ position: [0, 2.2, 4.5], fov: 42 }}
            className="w-full h-full"
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.9} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={1.3}
              castShadow
            />
            <pointLight position={[-4, 3, -2]} intensity={0.5} color="#C9E4DE" />
            <pointLight position={[4, -1, 2]} intensity={0.4} color="#FADADD" />

            <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.5}>
              <FoodMesh />
            </Float>

            <ContactShadows
              position={[0, -0.7, 0]}
              opacity={0.3}
              scale={6}
              blur={2.4}
              far={3}
              color="#93324B"
            />
          </Canvas>
        </Suspense>
      </ThreeErrorBoundary>
    </div>
  );
};

export default RestaurantScene;
