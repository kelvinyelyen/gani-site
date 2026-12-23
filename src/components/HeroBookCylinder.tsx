import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { BookItem } from '../data/books';

interface HeroBookCylinderProps {
  books: BookItem[];
  onHoverBook?: (book: BookItem | null) => void;
  onSelectBook?: (book: BookItem) => void;
  onCenterBookChange?: (book: BookItem) => void;
}

const SLOT_COUNT = 24;
const ANGLE_STEP = (Math.PI * 2) / SLOT_COUNT;
const ARC_WIDTH = 0.215; // clean breathing gap inside 0.2618 step
const CARD_HEIGHT = 1.28;
const CARD_ASPECT = 0.65; // classic book cover ratio (~2 : 3.08)
const BASE_DRIFT_RAD_PER_SEC = 0.055;
const CURVE_LIFT = 0.34; // stronger smile-curve rise toward outer edges

const VERTEX_SHADER = /* glsl */ `
  uniform float uAngle;
  uniform float uArcWidth;
  uniform float uRx;
  uniform float uRz;
  uniform float uCardHeight;
  uniform float uCurveLift;
  uniform float uVelocity;
  uniform float uHoverLift;

  varying vec2 vUv;
  varying float vTheta;

  void main() {
    vUv = uv;
    float theta = uAngle + position.x * uArcWidth;
    vTheta = theta;

    float c = cos(theta);
    float s = sin(theta);

    // Concave elliptical cylinder wrapping around the viewer
    float x = uRx * s;
    float z = -uRz * c;
    float y = position.y * uCardHeight + (1.0 - c) * uCurveLift + uHoverLift * 0.06;

    // Gentle elastic lean during fast drags
    x += position.y * clamp(uVelocity, -1.8, 1.8) * 0.055;

    // Subtle push forward toward the viewer on hover
    float pull = uHoverLift * 0.16;
    z += pull * c;
    x -= pull * s;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, z, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTextureAspect;
  uniform float uCardAspect;
  uniform float uRadius;
  uniform float uHasTexture;
  uniform vec3 uFallbackColor;
  uniform float uHoverLift;

  varying vec2 vUv;
  varying float vTheta;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    // Aspect-preserving cover-fit UVs in card space
    vec2 uv = vUv;
    float ratio = uTextureAspect / max(uCardAspect, 0.001);
    if (ratio > 1.0) {
      uv.x = (uv.x - 0.5) / ratio + 0.5;
    } else {
      uv.y = (uv.y - 0.5) * ratio + 0.5;
    }

    // Rounded corner SDF scaled by card aspect for circular corners
    vec2 aspectScale = vec2(uCardAspect, 1.0);
    vec2 p = (vUv - 0.5) * aspectScale;
    vec2 halfSize = 0.5 * aspectScale;
    float dist = roundedBoxSDF(p, halfSize, uRadius);
    float aa = 0.0035;
    float alpha = 1.0 - smoothstep(-aa, aa, dist);

    // Subtle fade only near the extreme off-screen horizon
    float edgeFade = 1.0 - smoothstep(1.08, 1.35, abs(vTheta));
    alpha *= edgeFade;

    if (alpha < 0.01) discard;

    vec3 color = uFallbackColor;
    if (uHasTexture > 0.5) {
      color = texture2D(uTexture, clamp(uv, 0.001, 0.999)).rgb;
    }

    // Subtle luminous hairline border right on the rounded rim
    float rim = smoothstep(-0.007 - aa, -0.003, dist) * (1.0 - smoothstep(0.0, aa * 1.5, dist));
    color = mix(color, vec3(0.95), rim * (0.14 + uHoverLift * 0.22));

    // Tiny vertical shadow sheen at edges for printed-jacket depth
    float edgeShade = 0.96 + 0.04 * cos(vTheta);
    color *= edgeShade * (1.0 + uHoverLift * 0.04);

    gl_FragColor = vec4(color, alpha);
  }
`;

function wrapAngle(angle: number): number {
  let a = (angle + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function getCylinderParams(width: number, height: number) {
  const aspect = Math.max(0.4, width / Math.max(height, 1));

  if (width < 640) {
    return {
      rx: 4.25,
      rz: 4.65,
      fov: THREE.MathUtils.clamp(45 - (aspect - 0.85) * 9, 38, 46),
      camZ: -1.35,
      camY: 0.04,
      arcWidth: 0.224,
      cardHeight: 1.62,
      curveLift: 0.28,
      aspect,
    };
  }

  if (width < 900 || aspect < 1.35) {
    return {
      rx: 3.45,
      rz: 4.7,
      fov: aspect < 1.2 ? 45 : 43,
      camZ: -0.25,
      camY: 0.04,
      arcWidth: 0.22,
      cardHeight: 1.28,
      curveLift: 0.3,
      aspect,
    };
  }

  return {
    rx: 3.55,
    rz: 4.95,
    fov: 42,
    camZ: -0.35,
    camY: 0,
    arcWidth: ARC_WIDTH,
    cardHeight: CARD_HEIGHT,
    curveLift: CURVE_LIFT,
    aspect,
  };
}

export function HeroBookCylinder({
  books,
  onHoverBook,
  onSelectBook,
  onCenterBookChange,
}: HeroBookCylinderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onHoverRef = useRef(onHoverBook);
  const onSelectRef = useRef(onSelectBook);
  const onCenterRef = useRef(onCenterBookChange);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    onHoverRef.current = onHoverBook;
  }, [onHoverBook]);

  useEffect(() => {
    onSelectRef.current = onSelectBook;
  }, [onSelectBook]);

  useEffect(() => {
    onCenterRef.current = onCenterBookChange;
  }, [onCenterBookChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || books.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    const geometry = new THREE.PlaneGeometry(1, 1, 22, 4);

    // Load each unique book cover texture once
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textureEntries = books.map((book) => {
      const entry = {
        texture: null as THREE.Texture | null,
        aspect: CARD_ASPECT,
        loaded: false,
      };
      loader.load(
        book.cover,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = maxAnisotropy;
          tex.generateMipmaps = true;
          const img = tex.image as { width?: number; height?: number } | undefined;
          if (img?.width && img?.height) {
            entry.aspect = img.width / img.height;
          }
          entry.texture = tex;
          entry.loaded = true;
        },
        undefined,
        () => {
          entry.loaded = false;
        },
      );
      return entry;
    });

    interface CardSlot {
      index: number;
      bookIndex: number;
      mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
      hoverValue: number;
    }

    const slots: CardSlot[] = [];
    for (let i = 0; i < SLOT_COUNT; i += 1) {
      const bookIndex = i % books.length;
      const book = books[bookIndex];
      const fallback = new THREE.Color(book.spineColor);

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uAngle: { value: 0 },
          uArcWidth: { value: ARC_WIDTH },
          uRx: { value: 3.55 },
          uRz: { value: 4.95 },
          uCardHeight: { value: CARD_HEIGHT },
          uCurveLift: { value: CURVE_LIFT },
          uVelocity: { value: 0 },
          uHoverLift: { value: 0 },
          uTexture: { value: null },
          uTextureAspect: { value: CARD_ASPECT },
          uCardAspect: { value: CARD_ASPECT },
          uRadius: { value: 0.036 },
          uHasTexture: { value: 0 },
          uFallbackColor: { value: fallback },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);
      slots.push({ index: i, bookIndex, mesh, hoverValue: 0 });
    }

    let params = getCylinderParams(container.clientWidth || 1, container.clientHeight || 1);

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      params = getCylinderParams(width, height);
      camera.fov = params.fov;
      camera.aspect = params.aspect;
      camera.position.set(0, params.camY, params.camZ);
      camera.lookAt(0, params.camY, -params.rz);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Motion & interaction state
    let rotation = 0;
    let velocity = 0;
    let isDragging = false;
    let dragAxis: 'none' | 'x' | 'y' = 'none';
    let activePointerId: number | null = null;
    let hasCapture = false;
    let startPointerX = 0;
    let startPointerY = 0;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let hoveredSlotIndex = -1;
    let activeBookId: string | null = null;
    let centerBookId: string | null = null;
    let rafId = 0;
    let isRunning = false;
    let isInView = true;
    let prevTime = performance.now();

    const rayOrigin = new THREE.Vector3();
    const rayDir = new THREE.Vector3();
    const tempVec = new THREE.Vector3();

    const hitTestSlot = (clientX: number, clientY: number): number => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return -1;

      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;

      rayOrigin.copy(camera.position);
      tempVec.set(ndcX, ndcY, 0.5).unproject(camera);
      rayDir.copy(tempVec).sub(rayOrigin).normalize();

      // Analytical ray-to-elliptical-cylinder intersection: (x/rx)^2 + (z/rz)^2 = 1
      const invRx2 = 1 / (params.rx * params.rx);
      const invRz2 = 1 / (params.rz * params.rz);
      const a = rayDir.x * rayDir.x * invRx2 + rayDir.z * rayDir.z * invRz2;
      const b = 2 * (rayOrigin.x * rayDir.x * invRx2 + rayOrigin.z * rayDir.z * invRz2);
      const c = rayOrigin.x * rayOrigin.x * invRx2 + rayOrigin.z * rayOrigin.z * invRz2 - 1;
      const disc = b * b - 4 * a * c;
      if (disc < 0 || a < 1e-6) return -1;

      const sqrtDisc = Math.sqrt(disc);
      const t1 = (-b - sqrtDisc) / (2 * a);
      const t2 = (-b + sqrtDisc) / (2 * a);

      // Pick the intersection on the front concave wall (z < 0, farthest forward t > 0)
      const candidates = [t1, t2].filter((t) => t > 0.1).sort((p, q) => p - q);
      for (const t of candidates) {
        const hx = rayOrigin.x + rayDir.x * t;
        const hy = rayOrigin.y + rayDir.y * t;
        const hz = rayOrigin.z + rayDir.z * t;
        if (hz >= 0) continue;

        const theta = Math.atan2(hx / params.rx, -hz / params.rz);
        const yCenter = (1 - Math.cos(theta)) * params.curveLift;
        if (Math.abs(hy - yCenter) > params.cardHeight * 0.52) continue;

        let bestIdx = -1;
        let bestDiff = params.arcWidth * 0.52;
        for (const slot of slots) {
          const slotAngle = wrapAngle(slot.index * ANGLE_STEP + rotation);
          const diff = Math.abs(wrapAngle(theta - slotAngle));
          if (diff <= bestDiff) {
            bestDiff = diff;
            bestIdx = slot.index;
          }
        }
        if (bestIdx !== -1) return bestIdx;
      }
      return -1;
    };

    const setHover = (slotIndex: number) => {
      if (hoveredSlotIndex === slotIndex) return;
      hoveredSlotIndex = slotIndex;
      const book = slotIndex >= 0 ? books[slots[slotIndex].bookIndex] : null;
      const nextId = book?.id ?? null;
      if (nextId !== activeBookId) {
        activeBookId = nextId;
        onHoverRef.current?.(book);
      }
      if (!isDragging) {
        canvas.style.cursor = slotIndex >= 0 ? 'pointer' : 'grab';
      }
    };

    const releaseCaptureSafe = (pointerId: number | null) => {
      if (!hasCapture || pointerId === null) return;
      hasCapture = false;
      try {
        canvas.releasePointerCapture(pointerId);
      } catch {
        // Ignore release errors.
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (activePointerId !== null) return;
      isDragging = true;
      activePointerId = event.pointerId;
      dragDistance = 0;
      startPointerX = event.clientX;
      startPointerY = event.clientY;
      lastPointerX = event.clientX;
      lastPointerTime = performance.now();
      velocity = 0;

      if (event.pointerType === 'mouse') {
        dragAxis = 'x';
        canvas.style.cursor = 'grabbing';
        try {
          canvas.setPointerCapture(event.pointerId);
          hasCapture = true;
        } catch {
          // Ignore capture failures on synthetic events.
        }
      } else {
        dragAxis = 'none';
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isDragging) {
        if (activePointerId !== null && event.pointerId !== activePointerId) return;

        if (dragAxis === 'none') {
          const totalX = event.clientX - startPointerX;
          const totalY = event.clientY - startPointerY;
          if (Math.hypot(totalX, totalY) <= 6) return;

          if (Math.abs(totalY) > Math.abs(totalX) * 1.15) {
            dragAxis = 'y';
            isDragging = false;
            activePointerId = null;
            return;
          }

          dragAxis = 'x';
          try {
            canvas.setPointerCapture(event.pointerId);
            hasCapture = true;
          } catch {
            // Ignore capture failures on synthetic events.
          }
        }

        if (dragAxis !== 'x') return;

        const now = performance.now();
        const dx = event.clientX - lastPointerX;
        const dt = Math.max(0.004, (now - lastPointerTime) / 1000);
        dragDistance += Math.abs(dx);

        // Moving pointer left reveals cards on the right (+angle)
        const sensitivity = event.pointerType === 'touch' ? 2.4 : 2.1;
        const angleDelta = -(dx / Math.max(canvas.clientWidth, 320)) * sensitivity;
        rotation += angleDelta;
        velocity = THREE.MathUtils.clamp(angleDelta / dt, -4.2, 4.2);

        lastPointerX = event.clientX;
        lastPointerTime = now;
        return;
      }

      if (isFinePointer && event.pointerType === 'mouse') {
        const hit = hitTestSlot(event.clientX, event.clientY);
        setHover(hit);
      }
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (activePointerId !== null && event.pointerId !== activePointerId) return;
      const wasDragging = isDragging;
      const releasedAxis = dragAxis;
      const releasedPointerId = activePointerId;
      isDragging = false;
      dragAxis = 'none';
      activePointerId = null;
      releaseCaptureSafe(releasedPointerId);

      if (!wasDragging) return;

      const tapThreshold = event.pointerType === 'touch' ? 10 : 6;
      if (releasedAxis !== 'y' && dragDistance < tapThreshold) {
        const hit = hitTestSlot(event.clientX, event.clientY);
        if (hit >= 0) {
          const book = books[slots[hit].bookIndex];
          onSelectRef.current?.(book);
        }
      }

      canvas.style.cursor = hoveredSlotIndex >= 0 ? 'pointer' : 'grab';
    };

    const handlePointerCancel = (event: PointerEvent) => {
      if (activePointerId !== null && event.pointerId !== activePointerId) return;
      const releasedPointerId = activePointerId;
      isDragging = false;
      dragAxis = 'none';
      activePointerId = null;
      releaseCaptureSafe(releasedPointerId);
      canvas.style.cursor = hoveredSlotIndex >= 0 ? 'pointer' : 'grab';
    };

    const handlePointerLeave = () => {
      if (!isDragging) {
        setHover(-1);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
        event.preventDefault();
        const delta = (event.deltaX / Math.max(canvas.clientWidth, 320)) * 1.65;
        rotation += delta;
        velocity = THREE.MathUtils.clamp(delta * 12, -3.5, 3.5);
      }
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerCancel);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    const animate = (now: number) => {
      if (!isInView || document.hidden) {
        isRunning = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (!isDragging || dragAxis !== 'x') {
        const drift = prefersReduced ? 0 : hoveredSlotIndex >= 0 ? BASE_DRIFT_RAD_PER_SEC * 0.25 : BASE_DRIFT_RAD_PER_SEC;
        rotation += (drift + velocity) * dt;
        velocity *= Math.pow(0.92, dt * 60);
        if (Math.abs(velocity) < 0.0005) velocity = 0;
      }

      // Dynamic elastic depth pull on fast flicks
      const dynamicRz = params.rz + Math.abs(velocity) * 0.22;

      let closestSlot: CardSlot | null = null;
      let closestAbsAngle = Infinity;

      for (const slot of slots) {
        const angle = wrapAngle(slot.index * ANGLE_STEP + rotation);
        const absAngle = Math.abs(angle);
        const visible = absAngle < 1.38;
        slot.mesh.visible = visible;
        if (!visible) continue;

        if (absAngle < closestAbsAngle) {
          closestAbsAngle = absAngle;
          closestSlot = slot;
        }

        const targetHover = slot.index === hoveredSlotIndex ? 1 : 0;
        slot.hoverValue += (targetHover - slot.hoverValue) * Math.min(1, dt * 12);

        const texEntry = textureEntries[slot.bookIndex];
        const u = slot.mesh.material.uniforms;
        u.uAngle.value = angle;
        u.uArcWidth.value = params.arcWidth;
        u.uRx.value = params.rx;
        u.uRz.value = dynamicRz;
        u.uCardHeight.value = params.cardHeight;
        u.uCurveLift.value = params.curveLift;
        u.uVelocity.value = velocity;
        u.uHoverLift.value = slot.hoverValue;

        if (texEntry.loaded && texEntry.texture && u.uHasTexture.value < 0.5) {
          u.uTexture.value = texEntry.texture;
          u.uTextureAspect.value = texEntry.aspect;
          u.uHasTexture.value = 1;
        }

        // Render outer (closer) cards cleanly in front of center cards
        slot.mesh.renderOrder = Math.round(absAngle * 100) + Math.round(slot.hoverValue * 200);
      }

      if (closestSlot) {
        const centerBook = books[closestSlot.bookIndex];
        if (centerBook.id !== centerBookId) {
          centerBookId = centerBook.id;
          onCenterRef.current?.(centerBook);
        }
      }

      renderer.render(scene, camera);
    };

    const syncLoopState = () => {
      const shouldRun = isInView && !document.hidden;
      if (shouldRun && !isRunning) {
        isRunning = true;
        prevTime = performance.now();
        rafId = requestAnimationFrame(animate);
      } else if (!shouldRun && isRunning) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        isRunning = false;
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isInView = entry.isIntersecting;
              syncLoopState();
            },
            { threshold: 0 },
          )
        : null;
    intersectionObserver?.observe(container);

    const handleVisibilityChange = () => {
      syncLoopState();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    syncLoopState();

    return () => {
      cancelAnimationFrame(rafId);
      isRunning = false;
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerCancel);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('wheel', handleWheel);

      for (const slot of slots) {
        slot.mesh.material.dispose();
        scene.remove(slot.mesh);
      }
      for (const entry of textureEntries) {
        entry.texture?.dispose();
      }
      geometry.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [books]);

  if (webglFailed) {
    return (
      <div className="no-scrollbar flex h-full w-full snap-x snap-mandatory items-center gap-4 overflow-x-auto px-6 py-6">
        {books.map((book) => (
          <button
            key={book.id}
            type="button"
            onClick={() => onSelectBook?.(book)}
            className="h-[72%] shrink-0 snap-center cursor-pointer overflow-hidden rounded-[6px] shadow-lg transition-transform hover:-translate-y-1"
          >
            <img
              src={book.cover}
              alt={book.title}
              className="block h-full w-auto aspect-[2/3.1] object-cover"
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D curved book gallery. Drag horizontally to explore."
      className="absolute inset-0 select-none"
    />
  );
}
