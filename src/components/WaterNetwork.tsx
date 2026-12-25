'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
export default function WaterNetwork() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    let R: THREE.WebGLRenderer, id = 0, visible = true;
    try { R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true }); } catch { return; }
    R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(36, 1, 0.1, 100), world = new THREE.Group();
    S.add(world, new THREE.HemisphereLight(0x9fe8ff, 0x020814, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 5); S.add(sun);
    const mat = (color: number, opacity = 1) => new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.6, transparent: opacity < 1, opacity });
    const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); world.add(o); return o; };
    const grid = new THREE.GridHelper(16, 24, 0x25d9f2, 0x0d3150); world.add(grid);
    [[-4, -1.5, 2.4], [3.8, 1.8, 1.7]].forEach(([x, z, h]) => {
      add(new THREE.CylinderGeometry(1, 1, h, 32, 1, true), mat(0x53e8d5, 0.2), x, h / 2 + 0.3, z);
      add(new THREE.CylinderGeometry(0.93, 0.93, h * 0.65, 32), mat(0x178dbb, 0.78), x, h * 0.33 + 0.3, z);
      [0.3, h + 0.3].forEach((y) => { add(new THREE.TorusGeometry(1, 0.06, 8, 40), mat(0x7adbed), x, y, z).rotation.x = Math.PI / 2; });
    });
    const pumps = [[0, 1.8], [0.6, -2]].map(([x, z]) => {
      add(new THREE.BoxGeometry(1.1, 0.7, 1.1), mat(0x10385a), x, 0.35, z);
      return add(new THREE.TorusGeometry(0.34, 0.08, 8, 6), mat(0x25d9f2), x, 0.9, z);
    });
    const paths = [[[-4, -1.5], [-2, 1.8], [0, 1.8]], [[0, 1.8], [2.4, 1.8], [3.8, 1.8]], [[-4, -1.5], [-1.5, -2], [0.6, -2]], [[0.6, -2], [3, -1.5], [3.8, 1.8]]]
      .map((p) => new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0.3, z))));
    paths.forEach((p) => add(new THREE.TubeGeometry(p, 40, 0.13, 10), mat(0x25b8d5, 0.45)));
    const bead = new THREE.SphereGeometry(0.08, 8, 8), glow = new THREE.MeshBasicMaterial({ color: 0x9af8f0 });
    const flow = paths.flatMap((p) => [0, 1, 2, 3, 4].map((i) => ({ p, o: i / 5, m: add(bead, glow) })));
    const profile = Array.from({ length: 33 }, (_, i) => { const t = Math.PI * (1 - i / 32); return new THREE.Vector2(0.6 * Math.sin(t) * Math.sin(t / 2), 0.75 * Math.cos(t)); });
    const dropMaterial = mat(0x25d9f2, 0.86);
    dropMaterial.metalness = 0.25;
    dropMaterial.roughness = 0.12;
    dropMaterial.emissive = new THREE.Color(0x087a92);
    dropMaterial.emissiveIntensity = 0.5;
    const drop = add(new THREE.LatheGeometry(profile, 48), dropMaterial, 0, 3, -0.2);
    const dots = new THREE.BufferGeometry();
    dots.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 450 }, (_, i) => (Math.random() - 0.5) * (i % 3 === 1 ? 6 : 14) + (i % 3 === 1 ? 2.5 : 0)), 3));
    world.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: 0x53e8d5, size: 0.04, transparent: true, opacity: 0.55 })));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerX = 0, pointerY = 0;
    const move = (e: PointerEvent) => {
      const bounds = c.getBoundingClientRect();
      pointerX = ((e.clientX - bounds.left) / bounds.width - 0.5) * 0.24;
      pointerY = ((e.clientY - bounds.top) / bounds.height - 0.5) * 0.24;
    };
    const leave = () => { pointerX = 0; pointerY = 0; };
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerleave', leave);
    const draw = (t: number) => {
      world.rotation.x += (pointerY - world.rotation.x) * 0.035;
      world.rotation.y = Math.sin(t / 6000) * 0.12 + pointerX;
      flow.forEach((f) => f.m.position.copy(f.p.getPointAt((f.o + t / 4000) % 1)));
      pumps.forEach((p) => { p.rotation.z = t / 500; });
      drop.position.y = 3 + Math.sin(t / 900) * 0.15;
      R.render(S, C);
    };
    const loop = (t: number) => { if (visible) draw(t); id = requestAnimationFrame(loop); };
    const size = new ResizeObserver(() => {
      const w = c.clientWidth, h = c.clientHeight;
      R.setSize(w, h, false); C.aspect = w / h;
      const k = Math.max(1, 1.7 / C.aspect); C.position.set(0, 7 * k, 12 * k); C.lookAt(0, 0.8, 0); C.updateProjectionMatrix(); draw(0);
    });
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    size.observe(c); seen.observe(c);
    if (!still) id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id); size.disconnect(); seen.disconnect();
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerleave', leave);
      S.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose?.(); }); R.dispose();
    };
  }, []);
  return <canvas ref={ref} className="net" role="img" aria-label="Illustrative 3D model of tanks, pumps and pipelines with flowing water" />;
}
