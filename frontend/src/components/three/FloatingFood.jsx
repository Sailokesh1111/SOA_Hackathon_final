import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const FoodMesh = () => {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      const t = performance.now() * 0.001;
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.1;
      groupRef.current.rotation.y = t * 0.4;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      {/* Porcelain plate */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.5, 1.2, 0.12, 32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* Plate inner rim - Rose Remedy Mint #C9E4DE */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.02, 32]} />
        <meshStandardMaterial color="#C9E4DE" roughness={0.3} />
      </mesh>

      {/* Cloche Dome - Rose Remedy Rose #FADADD with subtle metallic sheen */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial
          color="#FADADD"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Cloche handle - Rose Remedy Deep Accent #D45D79 */}
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color="#D45D79"
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.1, 16]} />
        <meshStandardMaterial color="#B84763" metalness={0.5} />
      </mesh>
    </group>
  );
};

export default FoodMesh;
