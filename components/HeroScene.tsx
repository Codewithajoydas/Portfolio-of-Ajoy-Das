"use client";
import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF, Center, Bounds, OrbitControls } from "@react-three/drei";

function AnimatedModel() {
  const { scene } = useGLTF("/models/animation.glb");
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

export default function HeroScene() {
  return (
    <Canvas style={{ width: "100vw", height: "100vh", position: "absolute" }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 2, 3]} intensity={1.5} />
      <OrbitControls makeDefault />

      <Suspense fallback={null}>
        <Bounds fit clip observe margin={1.2}>
          <AnimatedModel />
        </Bounds>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/models/animation.glb");
