import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Droplet } from 'lucide-react';

interface BloodDrop3DProps {
  className?: string;
  size?: number; // approx pixel size for width/height (default: 280)
}

export const BloodDrop3D: React.FC<BloodDrop3DProps> = ({
  className = '',
  size = 280,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL safely
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer | null = null;
    let animFrameId = 0;
    let isDisposed = false;

    // Track tab visibility to pause animation loop when hidden
    let isTabVisible = !document.hidden;
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    try {
      const width = container.clientWidth || size;
      const height = container.clientHeight || size;

      // Setup Scene & Camera
      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.2, 5.2);

      // WebGL Renderer
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);

      // Group holding our composite 3D subject: Drop + Red Blood Cells + Radial Ground Shadow
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // ========================================================
      // 1. PROCEDURAL 3D GLOSSY BLOOD DROPLET (Primary Subject)
      // ========================================================
      // Formed via LatheGeometry profile from sharp top tip to rounded bulb bottom
      const lathePoints: THREE.Vector2[] = [];
      const numSteps = 36;
      for (let i = 0; i <= numSteps; i++) {
        const t = i / numSteps; // 0 = bottom pole, 1 = top tip
        // Teardrop profile equation
        const y = -1.05 + t * 2.25; // height spans from -1.05 to 1.2
        // Radius equation: bulbous lower half, tapering cleanly to pointed vertex at t = 1
        const r = Math.sin(t * Math.PI) * (1.18 - t * 0.72) * 0.78;
        lathePoints.push(new THREE.Vector2(Math.max(0, r), y));
      }

      const dropGeometry = new THREE.LatheGeometry(lathePoints, 48);
      dropGeometry.computeVertexNormals();

      // Deep rich crimson PBR material with liquid glossy clearcoat
      const dropMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xB3202F),
        emissive: new THREE.Color(0x3B040B),
        roughness: 0.1,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 0.85,
        transmission: isSoftwareGl ? 0 : 0.25, // Soft fluid depth
        ior: 1.38, // Refractive index of human blood plasma
      });

      const dropMesh = new THREE.Mesh(dropGeometry, dropMaterial);
      dropMesh.position.y = 0.05;
      rootGroup.add(dropMesh);

      // ========================================================
      // 2. SECONDARY PART: ERYTHROCYTES / RED BLOOD CELL DISCS
      // ========================================================
      // Biconcave disc geometry: LatheGeometry with dimpled center
      const rbcPoints: THREE.Vector2[] = [];
      const rbcSteps = 20;
      for (let i = 0; i <= rbcSteps; i++) {
        const u = i / rbcSteps; // 0 at center, 1 at rim
        const radius = u * 0.45;
        // Biconcave disc profile (thinner in middle, thick donut rim)
        const halfHeight = (0.05 + 0.12 * Math.sin(u * Math.PI * 0.95)) * 0.85;
        rbcPoints.push(new THREE.Vector2(radius, halfHeight));
      }
      const rbcGeometry = new THREE.LatheGeometry(rbcPoints, 32);
      rbcGeometry.computeVertexNormals();

      const rbcMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xD92534),
        emissive: new THREE.Color(0x280206),
        roughness: 0.22,
        metalness: 0.05,
        clearcoat: 0.8,
        clearcoatRoughness: 0.12,
      });

      // RBC 1: Floating top-right, tilted
      const rbc1 = new THREE.Mesh(rbcGeometry, rbcMaterial);
      rbc1.position.set(1.25, 0.45, 0.35);
      rbc1.rotation.set(0.6, 0.4, 0.8);
      rbc1.scale.set(0.85, 0.85, 0.85);
      rootGroup.add(rbc1);

      // RBC 2: Floating bottom-left
      const rbc2 = new THREE.Mesh(rbcGeometry, rbcMaterial);
      rbc2.position.set(-1.15, -0.35, -0.2);
      rbc2.rotation.set(-0.5, 0.7, -0.4);
      rbc2.scale.set(0.7, 0.7, 0.7);
      rootGroup.add(rbc2);

      // RBC 3: Small accent disc floating background right
      const rbc3 = new THREE.Mesh(rbcGeometry, rbcMaterial);
      rbc3.position.set(0.8, -0.75, -0.6);
      rbc3.rotation.set(0.9, -0.3, 0.5);
      rbc3.scale.set(0.55, 0.55, 0.55);
      rootGroup.add(rbc3);

      // ========================================================
      // 3. CONTACT GROUNDING SHADOW
      // ========================================================
      // Soft procedural contact shadow disc underneath to prevent floating look
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 128;
      shadowCanvas.height = 128;
      const ctx = shadowCanvas.getContext('2d');
      if (ctx) {
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(150, 25, 36, 0.45)');
        gradient.addColorStop(0.4, 'rgba(179, 32, 47, 0.2)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
      }
      const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
      const shadowGeo = new THREE.PlaneGeometry(2.4, 2.4);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -1.25;
      rootGroup.add(shadowMesh);

      // ========================================================
      // 4. STUDIO LIGHTING RIG (Balanced Warm Key + Crimson Rim)
      // ========================================================
      // Warm key light
      const keyLight = new THREE.DirectionalLight(0xFFE4E6, 2.4);
      keyLight.position.set(3, 4, 4);
      scene.add(keyLight);

      // Cool/soft fill light
      const fillLight = new THREE.DirectionalLight(0x99B4D1, 1.0);
      fillLight.position.set(-3, -1, 3);
      scene.add(fillLight);

      // Vibrant ruby rim light from behind for specular liquid gloss
      const rimLight = new THREE.PointLight(0xFF4D6D, 3.2, 10);
      rimLight.position.set(-2, 2.5, -2.5);
      scene.add(rimLight);

      // Soft ambient hemisphere light
      const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0x1B2340, 1.2);
      scene.add(hemiLight);

      // ========================================================
      // 5. ANIMATION LOOP (Gentle Float, Smooth Yaw Rotation)
      // ========================================================
      const clock = new THREE.Clock();

      const animate = () => {
        if (isDisposed) return;

        if (isTabVisible && !prefersReducedMotion) {
          const elapsed = clock.getElapsedTime();

          // Gentle sinusoidal floating on Y axis
          dropMesh.position.y = 0.05 + Math.sin(elapsed * 1.6) * 0.08;
          // Slowly rotate drop for glossy surface highlights
          dropMesh.rotation.y = elapsed * 0.45;

          // Orbit/gentle floating for orbiting red blood cells
          rbc1.position.y = 0.45 + Math.sin(elapsed * 1.4 + 1) * 0.07;
          rbc1.rotation.y = elapsed * 0.5;
          rbc1.rotation.x = 0.6 + Math.cos(elapsed * 1.1) * 0.15;

          rbc2.position.y = -0.35 + Math.cos(elapsed * 1.5) * 0.06;
          rbc2.rotation.y = -elapsed * 0.4;

          rbc3.position.y = -0.75 + Math.sin(elapsed * 1.3 + 2) * 0.05;
          rbc3.rotation.z = elapsed * 0.3;

          // Subtle breathing scale on contact shadow in sync with drop height
          const shadowScale = 1.0 - (dropMesh.position.y - 0.05) * 1.2;
          shadowMesh.scale.set(shadowScale, shadowScale, 1);
          shadowMat.opacity = 0.55 * (1.0 - (dropMesh.position.y - 0.05) * 0.8);
        }

        if (renderer) {
          renderer.render(scene, camera);
        }

        animFrameId = requestAnimationFrame(animate);
      };

      // Single initial render
      renderer.render(scene, camera);

      // Start animation loop
      if (!prefersReducedMotion) {
        animFrameId = requestAnimationFrame(animate);
      }

      // Responsive Resize Observer
      const resizeObserver = new ResizeObserver((entries) => {
        if (isDisposed || !renderer) return;
        for (const entry of entries) {
          const newW = entry.contentRect.width;
          const newH = entry.contentRect.height;
          if (newW > 0 && newH > 0) {
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
            renderer.render(scene, camera);
          }
        }
      });
      resizeObserver.observe(container);

      // Cleanup on unmount
      return () => {
        isDisposed = true;
        cancelAnimationFrame(animFrameId);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        resizeObserver.disconnect();

        // Dispose geometries & materials
        dropGeometry.dispose();
        dropMaterial.dispose();
        rbcGeometry.dispose();
        rbcMaterial.dispose();
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTexture.dispose();

        if (renderer) {
          renderer.dispose();
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.warn('Three.js BloodDrop3D initialization error, using graceful fallback:', err);
      setHasError(true);
    }
  }, [size]);

  // Graceful fallback if WebGL fails
  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center p-6 ${className}`}
        style={{ width: size, height: size }}
      >
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] flex items-center justify-center text-white shadow-xl shadow-rose-900/30 animate-pulse">
          <Droplet className="w-12 h-12 fill-white" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative select-none pointer-events-none ${className}`}
      style={{ width: '100%', height: '100%', minHeight: size }}
      aria-hidden="true"
    />
  );
};
