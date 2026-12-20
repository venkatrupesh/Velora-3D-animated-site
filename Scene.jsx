import React, { useMemo, useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  RoundedBox,
  ContactShadows,
} from "@react-three/drei";
import * as T from "three";
function label() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  g.textAlign = "center";
  g.fillStyle = "#ffe4ac";
  g.font = "114px Georgia";
  g.fillText("V E L O R A", 512, 220);
  g.font = "46px Arial";
  g.fillText("O U D   A B S O L U", 512, 315);
  g.font = "26px Arial";
  g.fillText("E A U   D E   P A R F U M", 512, 395);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
// Elliptical lathed profile with a flat foot, wide belly and tapered shoulders.
function GrandFlacon({ map }) {
  const profile = useMemo(() => new T.SplineCurve([
    [0,-1.49],[.86,-1.49],[1.1,-1.39],[1.51,-.94],[1.64,-.5],
    [1.55,-.07],[1.26,.29],[.79,.54],[.41,.62],[.36,.75],[0,.75]
  ].map(([x,y])=>new T.Vector2(x,y))).getPoints(70), []);
  return <group scale={[1,1,.54]}>
    <mesh>
      <latheGeometry args={[profile,96]} />
      <meshPhysicalMaterial color="#ffe4b7" transparent opacity={.24}
        roughness={.08} clearcoat={1} ior={1.5} envMapIntensity={.5} />
    </mesh>
    <mesh position={[0,.01,0]} scale={[.91,.85,.91]}>
      <latheGeometry args={[profile,96]} />
      <meshPhysicalMaterial color="#772302" emissive="#310901"
        clearcoat={1} roughness={.19} envMapIntensity={.24} />
    </mesh>
    <mesh position={[0,-.49,1.66]}>
      <planeGeometry args={[1.84,.92]} />
      <meshBasicMaterial transparent map={map} toneMapped={false} />
    </mesh>
  </group>;
}

function Bottle({ angle, selected, reduced }) {
  const cap = useRef(),
    group = useRef(),
    map = useMemo(label, []);
  useFrame(({ camera, gl, clock }, dt) => {
    let box = gl.domElement.getBoundingClientRect(),
      progress = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
    if (reduced) progress = 0;
    camera.position.z =
      Math.max(6.8, (selected === 2 ? 6.25 : 5.7) / camera.aspect) +
      Math.min(1, Math.abs(progress)) * 1.8;
    const size = [0.69, 0.84, 1][selected];
    const scale = reduced
      ? size
      : T.MathUtils.damp(group.current.scale.y, size, 7, dt);
    group.current.scale.setScalar(scale);
    group.current.position.y = -1.49 * (1 - scale);
    let rot = group.current.rotation;
    rot.y = T.MathUtils.damp(
      rot.y,
      angle.current +
        progress * 1.2 +
        (reduced ? 0 : 0.14 * Math.sin(clock.elapsedTime * 0.7)),
      7,
      dt,
    );
    rot.x = progress * 0.14;
    const lift =
      Number(getComputedStyle(gl.domElement).getPropertyValue("--lift")) || 0;
    cap.current.position.set(-lift, lift * 0.38, 0);
    cap.current.rotation.z = lift * 0.2;
  });
  return (
    <group ref={group}>
      {selected === 0 ? (
        <group>
          <mesh position={[0, -0.31, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 2.36, 64]} />
            <meshPhysicalMaterial
              color="#722202"
              clearcoat={1}
              roughness={0.23}
              emissive="#300800"
            />
          </mesh>
          <mesh position={[0, -0.31, 0]}>
            <cylinderGeometry args={[0.34, 0.34, 2.38, 64]} />
            <meshPhysicalMaterial transparent opacity={0.19} color="#ffdc9d" />
          </mesh>
          <mesh position={[0, -0.24, 0.345]}>
            <planeGeometry args={[0.64, 0.32]} />
            <meshBasicMaterial transparent map={map} toneMapped={false} />
          </mesh>
        </group>
      ) : selected === 2 ? (
        <GrandFlacon map={map} />
      ) : (
        <>
          <RoundedBox
            args={[2.32, 2.21, 1.03]}
            radius={0.19}
            position={[0, -0.38, 0]}
          >
            <meshPhysicalMaterial
              color="#fff0da"
              transparent
              opacity={0.23}
              metalness={0.4}
              thickness={0.38}
              ior={1.5}
              roughness={0.06}
              clearcoat={1}
              envMapIntensity={0.38}
            />
          </RoundedBox>
          <RoundedBox
            args={[2.07, 1.88, 0.82]}
            radius={0.17}
            position={[0, -0.33, 0]}
          >
            <meshPhysicalMaterial
              color="#601a02"
              envMapIntensity={0.22}
              thickness={0.7}
              roughness={0.2}
              clearcoat={1}
              emissive="#2b0901"
            />
          </RoundedBox>
          <mesh position={[0, -0.32, 0.519]}>
            <planeGeometry args={[2.02, 1.01]} />
            <meshBasicMaterial transparent map={map} toneMapped={false} />
          </mesh>
        </>
      )}
      <mesh position={[0, 0.865, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.35, 64]} />
        <meshStandardMaterial color="#efb868" metalness={0.85} />
      </mesh>
      <group ref={cap} scale={selected === 0 ? [0.5, 1, 0.5] : selected === 2 ? [1.38, 1, 1.38] : [1, 1, 1]}>
        {[
          [0.67, 0.51, 1.24],
          [0.68, 0.025, 1.49],
          [0.68, 0.025, 1],
        ].map(([r, h, y]) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[r, r, h, 80]} />
            <meshStandardMaterial
              metalness={1}
              color="#ffbb56"
              roughness={0.24}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
export default function Scene({ done, fail, selected, reduced }) {
  const root = useRef(),
    angle = useRef(0),
    last = useRef(null),
    [active, A] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => A(e.isIntersecting));
    ob.observe(root.current);
    return () => ob.disconnect();
  }, []);
  return (
    <div
      className="viewer"
      ref={root}
      tabIndex={0}
      role="group"
      aria-label="Rotate bottle with drag or arrow keys"
      onKeyDown={(e) => {
        if (["ArrowRight", "ArrowLeft"].includes(e.key))
          angle.current += e.key === "ArrowRight" ? 0.4 : -0.4;
      }}
      onPointerDown={(e) => {
        last.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onLostPointerCapture={() => (last.current = null)}
      onPointerMove={(e) => {
        if (last.current !== null) {
          angle.current += (e.clientX - last.current) * 0.016;
          last.current = e.clientX;
        }
      }}
    >
      {
        <Canvas
          frameloop={active ? "always" : "never"}
          dpr={[1, 1.45]}
          camera={{ position: [0, 0.12, 6.2], fov: 37 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", fail);
            done();
          }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 2]} intensity={2} />
          <Environment resolution={128}>
            <mesh>
              <sphereGeometry args={[14, 32, 32]} />
              <meshBasicMaterial color="#493121" side={T.BackSide} />
            </mesh>
            {[-4, -1, 3, 5].map((x) => (
              <Lightformer
                key={x}
                intensity={2.1}
                position={[x, 1, x === 5 ? -3 : 4]}
                scale={[x === 3 ? 2 : 0.65, 9, 1]}
              />
            ))}
            <Lightformer
              intensity={1.4}
              position={[0, 5, 0]}
              rotation-x={Math.PI / 2}
              scale={6}
            />
          </Environment>
          <Bottle selected={selected} angle={angle} reduced={reduced} />
          <ContactShadows
            position={[0, -1.51, 0]}
            opacity={0.55}
            scale={6}
            blur={2}
            far={3}
            key={selected}
            frames={2}
          />
        </Canvas>
      }
    </div>
  );
}
