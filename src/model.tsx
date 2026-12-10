import React,{useEffect,useRef,useState} from 'react';import * as THREE from 'three';export default function Pizza3D({
  base,
  sauce,
  cheese,
  vegetables,
  size,
}: {
  base: string;
  sauce: string;
  cheese: string;
  vegetables: string[];
  size: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    group: THREE.Group;
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    frame: number;
    dispose: () => void;
  } | null>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      node.textContent = "3D preview unavailable on this device";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    node.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 5.3, 7.5);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xfff0dc, 0x4b2614, 2.3));
    const light = new THREE.DirectionalLight(0xffd3a0, 3);
    light.position.set(3, 7, 4);
    scene.add(light);
    const group = new THREE.Group();
    scene.add(group);
    let dragging = false,
      lastX = 0,
      lastY = 0,
      raf = 0;
    const resize = () => {
      const w = node.clientWidth || 400,
        h = node.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      group.rotation.y += (e.clientX - lastX) * 0.008;
      group.rotation.x = THREE.MathUtils.clamp(
        group.rotation.x + (e.clientY - lastY) * 0.005,
        -0.4,
        0.4,
      );
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const up = () => (dragging = false);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = THREE.MathUtils.clamp(
        camera.position.z + e.deltaY * 0.008,
        5,
        11,
      );
    };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.addEventListener("pointercancel", up);
    renderer.domElement.addEventListener("wheel", wheel, { passive: false });
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (
        !dragging &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        group.rotation.y += 0.0015;
      renderer.render(scene, camera);
    };
    animate();
    sceneRef.current = {
      scene,
      group,
      renderer,
      camera,
      frame: raf,
      dispose: () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        renderer.domElement.removeEventListener("pointerdown", down);
        renderer.domElement.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("pointerup", up);
        renderer.domElement.removeEventListener("pointercancel", up);
        renderer.domElement.removeEventListener("wheel", wheel);
        group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      },
    };
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    const g = ctx.group;
    while (g.children.length) {
      const obj = g.children[0];
      g.remove(obj);
      obj.traverse((x) => {
        if (x instanceof THREE.Mesh) {
          x.geometry.dispose();
          (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) =>
            m.dispose(),
          );
        }
      });
    }
    const mat = (color: number, roughness = 0.87) =>
      new THREE.MeshStandardMaterial({ color, roughness });
    const addDisk = (
      radius: number,
      height: number,
      color: number,
      y: number,
    ) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 72),
        mat(color),
      );
      m.position.y = y;
      g.add(m);
      return m;
    };
    const scale = size === "Large" ? 1.18 : size === "Small" ? 0.82 : 1;
    g.scale.setScalar(scale);
    addDisk(2, 0.24, base === "Whole Wheat" ? 0xa87a43 : 0xd6a05a, 0);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.89, 0.2, 14, 88),
      mat(base === "Cheese Stuffed" ? 0xf5bd65 : 0xc88942),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16;
    g.add(rim);
    const sauceColors: { [key: string]: number } = {
      Tomato: 0xb82d1d,
      BBQ: 0x71301c,
      Garlic: 0xe9d4a4,
      "Spicy Tomato": 0xc31c12,
      "White Sauce": 0xf1e1c5,
    };
    addDisk(1.75, 0.045, sauceColors[sauce] || 0xb82d1d, 0.155);
    addDisk(
      1.69,
      0.06,
      cheese === "Cheddar"
        ? 0xf5a828
        : cheese === "Vegan Cheese"
          ? 0xe2c982
          : 0xffe6a1,
      0.205,
    );
    const toppingColors: { [key: string]: number } = {
      Onion: 0xb58abd,
      Mushroom: 0xb99b76,
      "Bell Pepper": 0x258a42,
      "Sweet Corn": 0xf8c931,
      Tomato: 0xd93120,
      Olives: 0x292d20,
      Jalapeño: 0x43872c,
    };
    vegetables.forEach((name, j) => {
      for (let k = 0; k < 9; k++) {
        const a = k * 2.399 + j * 0.67,
          r = 0.35 + Math.sqrt((k + 0.5) / 10) * 1.17;
        const shape =
          name === "Olives"
            ? new THREE.TorusGeometry(0.09, 0.037, 7, 12)
            : new THREE.SphereGeometry(
                name === "Sweet Corn" ? 0.07 : 0.11,
                10,
                7,
              );
        const m = new THREE.Mesh(shape, mat(toppingColors[name] || 0x478d31));
        m.position.set(
          Math.cos(a) * r,
          0.26 + ((k + j) % 3) * 0.013,
          Math.sin(a) * r,
        );
        if (name === "Olives") m.rotation.x = Math.PI / 2;
        else m.scale.y = 0.3;
        m.rotation.y = a;
        g.add(m);
      }
    });
  }, [base, sauce, cheese, vegetables.join("|"), size]);
  return (
    <div
      ref={host}
      className="pv-three-canvas"
      role="img"
      aria-label={`Interactive 3D ${size} pizza with ${base} base, ${sauce} sauce, ${cheese} cheese and ${vegetables.join(", ") || "no extra vegetables"}. Drag to rotate.`}
    />
  );
}

