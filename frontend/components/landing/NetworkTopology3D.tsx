"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/**
 * Интерактивная 3D-топология сети (three.js, lazy ssr:false на лендинге):
 * Core в центре, PE-кольцо, CE-узлы. Вращение и зум - перетаскиванием/колесом,
 * наведение подсвечивает узел. Медленный дрейф камеры останавливается при
 * первом взаимодействии и при prefers-reduced-motion.
 */
type NodeDef = { id: string; label: string; pos: [number, number, number]; color: number; radius: number };

const NODES: NodeDef[] = [
  { id: "core", label: "CORE", pos: [0, 0.4, 0], color: 0xff5500, radius: 0.42 },
  { id: "pe1", label: "PE-1", pos: [-3.2, 1.2, -1.4], color: 0x2aa58b, radius: 0.3 },
  { id: "pe2", label: "PE-2", pos: [3.1, 1.4, -1.2], color: 0x2aa58b, radius: 0.3 },
  { id: "pe3", label: "PE-3", pos: [0.2, 1.9, 2.6], color: 0x2aa58b, radius: 0.3 },
  { id: "ce1", label: "CE-1", pos: [-4.6, -0.9, 1.2], color: 0xf4f4f5, radius: 0.22 },
  { id: "ce2", label: "CE-2", pos: [4.5, -0.8, 1.4], color: 0xf4f4f5, radius: 0.22 },
  { id: "ce3", label: "CE-3", pos: [-0.6, -1.5, -2.8], color: 0xf4f4f5, radius: 0.22 },
];

const EDGES: Array<[string, string]> = [
  ["core", "pe1"], ["core", "pe2"], ["core", "pe3"],
  ["pe1", "ce1"], ["pe2", "ce2"], ["pe3", "ce3"], ["pe1", "pe2"], ["pe2", "pe3"], ["pe3", "pe1"],
];

export default function NetworkTopology3D({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 3.2, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 5;
    controls.maxDistance = 16;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.7;
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
    });

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 6, 6);
    scene.add(key);

    const byId = new Map<string, THREE.Mesh>();
    const sphereGeo = new THREE.SphereGeometry(1, 28, 20);
    for (const def of NODES) {
      const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.35, metalness: 0.1 });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(...def.pos);
      mesh.scale.setScalar(def.radius);
      mesh.userData = { label: def.label, baseScale: def.radius };
      scene.add(mesh);
      byId.set(def.id, mesh);
    }

    const lineMat = new THREE.LineBasicMaterial({ color: 0x3f3f46, transparent: true, opacity: 0.85 });
    const edgeLines: Array<{ a: THREE.Vector3; b: THREE.Vector3 }> = [];
    for (const [aId, bId] of EDGES) {
      const a = new THREE.Vector3(...NODES.find((n) => n.id === aId)!.pos);
      const b = new THREE.Vector3(...NODES.find((n) => n.id === bId)!.pos);
      edgeLines.push({ a, b });
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      scene.add(new THREE.Line(geo, lineMat));
    }

    // Импульсы по рёбрам: маленькие сферы бегут от узла к узлу
    const pulses: Array<{ mesh: THREE.Mesh; edge: number; t: number; speed: number }> = [];
    const pulseGeo = new THREE.SphereGeometry(0.07, 12, 8);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff5500 });
    edgeLines.forEach((edge, i) => {
      if (i % 2 === 1) return;
      const mesh = new THREE.Mesh(pulseGeo, pulseMat);
      scene.add(mesh);
      pulses.push({ mesh, edge: i, t: Math.random(), speed: 0.12 + Math.random() * 0.18 });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let hovered: THREE.Mesh | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...byId.values()], false);
      const hit = (hits[0]?.object as THREE.Mesh | undefined) ?? null;
      if (hit !== hovered) {
        if (hovered) hovered.scale.setScalar(hovered.userData.baseScale);
        hovered = hit;
        if (hovered) {
          hovered.scale.setScalar(hovered.userData.baseScale * 1.45);
          if (labelRef.current) {
            labelRef.current.textContent = hovered.userData.label;
            labelRef.current.style.opacity = "1";
          }
          renderer.domElement.style.cursor = "pointer";
        } else {
          if (labelRef.current) labelRef.current.style.opacity = "0";
          renderer.domElement.style.cursor = "grab";
        }
      }

      if (!reduced) {
        for (const p of pulses) {
          p.t = (p.t + dt * p.speed) % 1;
          const e = edgeLines[p.edge];
          p.mesh.position.lerpVectors(e.a, e.b, p.t);
          p.mesh.visible = true;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      controls.dispose();
      sphereGeo.dispose();
      pulseGeo.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.material.dispose();
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div ref={mountRef} className="h-full w-full min-h-[280px]" aria-hidden="true" />
      <div
        ref={labelRef}
        className="pointer-events-none absolute left-3 top-3 font-mono text-xs font-bold tracking-widest text-signal-500 opacity-0 transition-opacity"
        aria-hidden="true"
      />
    </div>
  );
}
