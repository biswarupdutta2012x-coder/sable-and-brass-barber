import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface StarfieldProps {
  className?: string;
}

// ── Colour palette ────────────────────────────────────────────────────────
const COLORS = {
  white: new THREE.Color('#ffffff'),
  silver: new THREE.Color('#c4c4c4'),
  icyBlue: new THREE.Color('#b8dcff'),
  electricBlue: new THREE.Color('#4f8cff'),
  violet: new THREE.Color('#8b5cf6'),
  purple: new THREE.Color('#a855f7'),
  lavender: new THREE.Color('#c4b5fd'),
  magenta: new THREE.Color('#e879f9'),
  crimson: new THREE.Color('#dc2626'),
  ruby: new THREE.Color('#7a1212'),
  softPink: new THREE.Color('#f9a8d4'),
  goldWhite: new THREE.Color('#fff4d6'),
  paleBlue: new THREE.Color('#d6e8ff'),
};

type LayerSpec = {
  count: number;
  zRange: number;
  sizeMin: number;
  sizeMax: number;
  colors: THREE.Color[];
  weights: number[];
  speed: number;
  brightnessMin: number;
  brightnessMax: number;
  twinkleMin: number;
  twinkleMax: number;
  diffractionRatio: number;
};

const vertexShader = `
attribute vec3 color;
attribute float aSize;
attribute float aTwinkleSpeed;
attribute float aTwinklePhase;
attribute float aBrightness;
attribute float aDriftSpeed;
attribute float aZRange;
attribute float aDiffraction;

uniform float uTime;
uniform vec3 uCursor;
uniform float uCursorStrength;
uniform float uPixelRatio;
uniform float uReducedMotion;

varying vec3 vColor;
varying float vBrightness;
varying float vTwinkle;
varying float vDiffraction;

void main() {
  vColor = color;
  vBrightness = aBrightness;
  vDiffraction = aDiffraction;

  vec3 pos = position;

  // Drift along Z with wrap-around.
  float speed = uReducedMotion > 0.5 ? 0.0 : aDriftSpeed;
  float z = pos.z + uTime * speed;
  float range = aZRange;
  z = mod(z + range, range * 2.0) - range;
  pos.z = z;

  // Stars are phobic to the cursor: push away.
  if (uCursorStrength != 0.0) {
    vec2 toCursor = uCursor.xy - pos.xy;
    float dist = length(toCursor);
    float falloff = smoothstep(320.0, 0.0, dist);
    float push = uCursorStrength * falloff * falloff;
    vec2 dir = dist > 0.001 ? normalize(toCursor) : vec2(0.0);
    pos.xy -= dir * push;
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float pointSize = aSize * uPixelRatio * (260.0 / max(1.0, -mvPosition.z));
  gl_PointSize = clamp(pointSize, 1.0, 128.0);

  vTwinkle = 0.5 + 0.5 * sin(uTime * aTwinkleSpeed + aTwinklePhase);

  gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
varying vec3 vColor;
varying float vBrightness;
varying float vTwinkle;
varying float vDiffraction;

uniform float uReducedMotion;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  if (d > 0.5) discard;

  float alpha = smoothstep(0.5, 0.05, d);
  alpha = pow(alpha, 1.5);

  float twinkle = uReducedMotion > 0.5 ? 1.0 : mix(0.75, 1.25, vTwinkle);
  float glow = exp(-d * 2.6) * 0.75;
  float halo = exp(-d * 1.4) * 0.30;

  vec3 col = vColor * (vBrightness * twinkle) + vColor * glow + vColor * halo;

  // Exceptional stars: radial glow + delicate diffraction cross.
  if (vDiffraction > 0.5) {
    float rg = exp(-d * 1.8) * 0.9;
    col += vColor * rg;
    if (abs(uv.x) < 0.018 || abs(uv.y) < 0.018) {
      float crossAlpha = (1.0 - smoothstep(0.0, 0.48, d)) * 0.85;
      alpha = max(alpha, crossAlpha);
      col += vColor * crossAlpha * 0.9;
    }
  }

  gl_FragColor = vec4(col, alpha * vBrightness * twinkle);
}
`;

function pickColor(colors: THREE.Color[], weights: number[]): THREE.Color {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < colors.length; i++) {
    acc += weights[i];
    if (r <= acc) return colors[i];
  }
  return colors[colors.length - 1];
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function Starfield({ className }: StarfieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl') ||
      testCanvas.getContext('experimental-webgl');
    if (!gl) {
      setHasWebGL(false);
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isMobile = window.innerWidth < 768 || 'ontouchstart' in window;

    const farCount = isMobile ? 4000 : 18000;
    const midCount = isMobile ? 2800 : 12000;
    const nearCount = isMobile ? 1200 : 5000;
    const exceptionalCount = isMobile ? 350 : 1500;
    const nebulaCount = isMobile ? 500 : 2000;

    const totalCount =
      farCount + midCount + nearCount + exceptionalCount + nebulaCount;

    const specs: { spec: LayerSpec; count: number }[] = [
      {
        count: farCount,
        spec: {
          count: farCount,
          zRange: 600,
          sizeMin: 1.6,
          sizeMax: 2.6,
          colors: [COLORS.white, COLORS.silver, COLORS.icyBlue, COLORS.lavender, COLORS.paleBlue],
          weights: [0.35, 0.15, 0.25, 0.15, 0.10],
          speed: 0.4,
          brightnessMin: 0.7,
          brightnessMax: 1.0,
          twinkleMin: 0.1,
          twinkleMax: 0.4,
          diffractionRatio: 0,
        },
      },
      {
        count: midCount,
        spec: {
          count: midCount,
          zRange: 420,
          sizeMin: 2.6,
          sizeMax: 4.2,
          colors: [COLORS.white, COLORS.icyBlue, COLORS.electricBlue, COLORS.violet, COLORS.purple, COLORS.lavender, COLORS.magenta, COLORS.softPink, COLORS.crimson],
          weights: [0.22, 0.16, 0.12, 0.12, 0.10, 0.10, 0.08, 0.06, 0.04],
          speed: 1.2,
          brightnessMin: 0.85,
          brightnessMax: 1.05,
          twinkleMin: 0.3,
          twinkleMax: 0.8,
          diffractionRatio: 0,
        },
      },
      {
        count: nearCount,
        spec: {
          count: nearCount,
          zRange: 280,
          sizeMin: 4.0,
          sizeMax: 6.8,
          colors: [COLORS.white, COLORS.electricBlue, COLORS.violet, COLORS.purple, COLORS.magenta, COLORS.crimson, COLORS.softPink, COLORS.icyBlue],
          weights: [0.20, 0.14, 0.14, 0.12, 0.12, 0.08, 0.10, 0.10],
          speed: 2.6,
          brightnessMin: 0.95,
          brightnessMax: 1.15,
          twinkleMin: 0.6,
          twinkleMax: 1.2,
          diffractionRatio: 0,
        },
      },
      {
        count: exceptionalCount,
        spec: {
          count: exceptionalCount,
          zRange: 320,
          sizeMin: 6.5,
          sizeMax: 10.0,
          colors: [COLORS.white, COLORS.icyBlue, COLORS.goldWhite, COLORS.magenta, COLORS.violet],
          weights: [0.30, 0.25, 0.20, 0.15, 0.10],
          speed: 1.0,
          brightnessMin: 1.1,
          brightnessMax: 1.45,
          twinkleMin: 0.8,
          twinkleMax: 1.4,
          diffractionRatio: 0.7,
        },
      },
      {
        count: nebulaCount,
        spec: {
          count: nebulaCount,
          zRange: 360,
          sizeMin: 9.0,
          sizeMax: 20.0,
          colors: [COLORS.crimson, COLORS.ruby, COLORS.magenta, COLORS.violet, COLORS.purple],
          weights: [0.30, 0.25, 0.20, 0.15, 0.10],
          speed: 0.3,
          brightnessMin: 0.35,
          brightnessMax: 0.55,
          twinkleMin: 0,
          twinkleMax: 0,
          diffractionRatio: 0,
        },
      },
    ];

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      2000,
    );
    camera.position.set(0, 0, 120);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(
      Math.max(container.clientWidth, 1),
      Math.max(container.clientHeight, 1),
    );
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    // Build merged geometry.
    const positions = new Float32Array(totalCount * 3);
    const colors = new Float32Array(totalCount * 3);
    const sizes = new Float32Array(totalCount);
    const twinkleSpeeds = new Float32Array(totalCount);
    const twinklePhases = new Float32Array(totalCount);
    const brightnesses = new Float32Array(totalCount);
    const driftSpeeds = new Float32Array(totalCount);
    const zRanges = new Float32Array(totalCount);
    const diffractions = new Float32Array(totalCount);

    let offset = 0;
    const xSpread = isMobile ? 1400 : 2200;
    const ySpread = isMobile ? 800 : 1300;

    for (const { spec, count } of specs) {
      for (let i = 0; i < count; i++) {
        const idx = offset + i;
        positions[idx * 3] = (Math.random() - 0.5) * xSpread;
        positions[idx * 3 + 1] = (Math.random() - 0.5) * ySpread;
        positions[idx * 3 + 2] = (Math.random() - 0.5) * spec.zRange * 2;

        const c = pickColor(spec.colors, spec.weights);
        colors[idx * 3] = c.r;
        colors[idx * 3 + 1] = c.g;
        colors[idx * 3 + 2] = c.b;

        sizes[idx] = rand(spec.sizeMin, spec.sizeMax);
        const twinkle =
          spec.twinkleMax > spec.twinkleMin
            ? rand(spec.twinkleMin, spec.twinkleMax)
            : 0;
        twinkleSpeeds[idx] = twinkle;
        twinklePhases[idx] = Math.random() * Math.PI * 2;
        brightnesses[idx] = rand(spec.brightnessMin, spec.brightnessMax);
        driftSpeeds[idx] = spec.speed;
        zRanges[idx] = spec.zRange;
        diffractions[idx] =
          Math.random() < spec.diffractionRatio ? 1.0 : 0.0;
      }
      offset += count;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aTwinkleSpeed', new THREE.BufferAttribute(twinkleSpeeds, 1));
    geometry.setAttribute('aTwinklePhase', new THREE.BufferAttribute(twinklePhases, 1));
    geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
    geometry.setAttribute('aDriftSpeed', new THREE.BufferAttribute(driftSpeeds, 1));
    geometry.setAttribute('aZRange', new THREE.BufferAttribute(zRanges, 1));
    geometry.setAttribute('aDiffraction', new THREE.BufferAttribute(diffractions, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCursor: { value: new THREE.Vector3() },
        uCursorStrength: { value: reducedMotion ? 0 : isMobile ? 24 : 48 },
        uPixelRatio: { value: pixelRatio },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Click ripples.
    const ripples: { mesh: THREE.Mesh; life: number }[] = [];
    function addRipple() {
      const geometry = new THREE.RingGeometry(0.1, 1, 48);
      const material = new THREE.MeshBasicMaterial({
        color: 0xc92a2a,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, 0, camera.position.z - 55);
      scene.add(mesh);
      ripples.push({ mesh, life: 1 });
    }

    // Interaction state.
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onMouseMove = (event: MouseEvent) => {
      mouse.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
      const touch = event.touches[0];
      mouse.targetX = (touch.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (touch.clientY / window.innerHeight - 0.5) * 2;
    };
    const onClick = () => addRipple();

    window.addEventListener('mousemove', onMouseMove);
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
      const touch = event.touches[0];
      mouse.targetX = (touch.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (touch.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('click', onClick);

    // Scroll progress based on the hero section.
    let scrollProgress = 0;
    const onScroll = () => {
      const hero = document.getElementById('home');
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const height = hero.offsetHeight || window.innerHeight;
      scrollProgress = Math.min(Math.max(-rect.top / height, 0), 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Resize handling.
    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      material.uniforms.uPixelRatio.value = Math.min(
        window.devicePixelRatio,
        isMobile ? 1.5 : 2,
      );
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener('resize', resize);
    resize();

    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const cursorTarget = new THREE.Vector3();

    const clock = new THREE.Clock();
    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      if (!reducedMotion) {
        raycaster.setFromCamera(
          new THREE.Vector2(mouse.x, -mouse.y),
          camera,
        );
        const hit = raycaster.ray.intersectPlane(plane, cursorTarget);
        if (hit) material.uniforms.uCursor.value.copy(cursorTarget);
      }

      material.uniforms.uTime.value = elapsed;

      // Parallax camera.
      camera.position.x += (mouse.x * 10 - camera.position.x) * 0.06;
      camera.position.y += (-mouse.y * 7 - camera.position.y) * 0.06;

      // Scroll-driven depth.
      const targetZ = 120 - scrollProgress * 70;
      camera.position.z += (targetZ - camera.position.z) * 0.08;

      // Update ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.life -= delta * 1.1;
        const scale = (1 - ripple.life) * 46 + 0.1;
        ripple.mesh.scale.set(scale, scale, 1);
        (ripple.mesh.material as THREE.MeshBasicMaterial).opacity =
          Math.max(0, ripple.life * 0.6);
        if (ripple.life <= 0) {
          scene.remove(ripple.mesh);
          ripple.mesh.geometry.dispose();
          (ripple.mesh.material as THREE.Material).dispose();
          ripples.splice(i, 1);
        }
      }

      // Fade starfield as the user scrolls away.
      const opacity = 1 - scrollProgress * 0.8;
      if (container) container.style.opacity = String(Math.max(0.12, opacity));

      renderer.render(scene, camera);
    }

    if (reducedMotion) {
      material.uniforms.uTime.value = 0;
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      resizeObserver.disconnect();

      ripples.forEach((ripple) => {
        scene.remove(ripple.mesh);
        ripple.mesh.geometry.dispose();
        (ripple.mesh.material as THREE.Material).dispose();
      });

      geometry.dispose();
      material.dispose();
      scene.remove(points);

      renderer.dispose();
      if (container && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!hasWebGL) {
    return (
      <div
        className={className}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 30% 40%, rgba(201,42,42,0.35), transparent 60%), radial-gradient(ellipse at 70% 60%, rgba(122,18,18,0.25), transparent 60%), #0b0b0b',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
    />
  );
}
