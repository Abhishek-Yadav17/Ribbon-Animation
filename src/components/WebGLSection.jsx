import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const bgVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const bgFragment = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(uAspect, 1.0);

    float d = distance(p, m);
    float ripple = sin(d * 28.0 - uTime * 3.0) * exp(-d * 5.0);
    vec2 dir = (p - m) / max(d, 0.0001);
    p += dir * ripple * 0.03;

    float flow =
      sin(p.x * 3.0 + uTime * 0.4 + uScroll * 4.0) +
      sin(p.y * 4.0 - uTime * 0.3) +
      sin((p.x + p.y) * 2.5 + uTime * 0.2);

    float t = clamp(flow / 6.0 + 0.5 + p.x * 0.3, 0.0, 1.0);

    vec3 col = t < 0.5
      ? mix(uColorA, uColorB, t * 2.0)
      : mix(uColorB, uColorC, (t - 0.5) * 2.0);

    col += ripple * 0.08;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const blobVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying float vDisp;

  void main() {
    vec3 p = position;

    float n =
      sin(p.x * 2.0 + uTime * 0.8) *
      sin(p.y * 2.3 + uTime * 0.6) *
      sin(p.z * 2.1 + uTime * 0.7);

    float amp = 0.18 + uScroll * 0.25 + length(uMouse - 0.5) * 0.15;

    vDisp = n;
    vNormal = normalize(normalMatrix * normal);

    vec3 displaced = p + normal * n * amp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const blobFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec3 uInk;
  varying vec3 vNormal;
  varying float vDisp;

  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 2.5);

    float t = vDisp * 0.5 + 0.5;
    vec3 base = mix(uInk, mix(uColorC, uColorA, t), 0.55);
    vec3 col = mix(base, uColorB, fresnel);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const COLORS = {
  a: "#ff5d3b",
  b: "#ffb347",
  c: "#7c5cff",
  ink: "#1d1a22",
};

export default function WebGLSection() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5;

    const mouse = { target: new THREE.Vector2(0.5, 0.5), current: new THREE.Vector2(0.5, 0.5) };
    const scroll = { target: 0, current: 0 };

    const colorUniforms = {
      uColorA: { value: new THREE.Color(COLORS.a) },
      uColorB: { value: new THREE.Color(COLORS.b) },
      uColorC: { value: new THREE.Color(COLORS.c) },
    };

    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: bgVertex,
      fragmentShader: bgFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uAspect: { value: 1 },
        uMouse: { value: mouse.current },
        ...colorUniforms,
      },
    });
    const bgGeometry = new THREE.PlaneGeometry(2, 2);
    const background = new THREE.Mesh(bgGeometry, bgMaterial);
    background.frustumCulled = false;
    background.renderOrder = -1;
    scene.add(background);

    const blobMaterial = new THREE.ShaderMaterial({
      vertexShader: blobVertex,
      fragmentShader: blobFragment,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: mouse.current },
        uInk: { value: new THREE.Color(COLORS.ink) },
        ...colorUniforms,
      },
    });
    const blobGeometry = new THREE.IcosahedronGeometry(1.3, 32);
    const blob = new THREE.Mesh(blobGeometry, blobMaterial);
    scene.add(blob);

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = camera.aspect < 1 ? 7 : 5;
      camera.updateProjectionMatrix();
      bgMaterial.uniforms.uAspect.value = camera.aspect;
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onPointerMove = (event) => {
      const rect = section.getBoundingClientRect();
      mouse.target.set(
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height
      );
    };
    const onPointerLeave = () => mouse.target.set(0.5, 0.5);
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);

    let visible = false;
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        scroll.target = self.progress;
      },
      onToggle: (self) => {
        visible = self.isActive;
      },
    });

    function tick(time, deltaTime) {
      if (!visible) return;

      const ease = 1 - Math.exp(-deltaTime / 120);
      mouse.current.lerp(mouse.target, ease);
      scroll.current += (scroll.target - scroll.current) * ease;

      bgMaterial.uniforms.uTime.value = time;
      bgMaterial.uniforms.uScroll.value = scroll.current;
      blobMaterial.uniforms.uTime.value = time;
      blobMaterial.uniforms.uScroll.value = scroll.current;

      blob.rotation.y = time * 0.2 + scroll.current * Math.PI * 2;
      blob.rotation.x = (mouse.current.y - 0.5) * 0.6;
      blob.rotation.z = (mouse.current.x - 0.5) * -0.4;

      renderer.render(scene, camera);
    }
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      resizeObserver.disconnect();
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      bgGeometry.dispose();
      bgMaterial.dispose();
      blobGeometry.dispose();
      blobMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        aria-label="Interactive WebGL shader scene"
      />
    </section>
  );
}