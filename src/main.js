/* ==========================================================================
   ATELIER VERTEX — IMMERSIVE 3D SHOWROOM ENGINE
   ========================================================================== */

import { gsap } from 'gsap';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. CUSTOM DUAL-LAYER TRAILING LERP CURSOR
     ========================================================================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  
  if (cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0; // Mouse cursor coordinates
    let ringX = 0, ringY = 0;   // Trailing circle coordinates
    
    // Physics LERP (Linear Interpolation) constant: 0.15 represents fluid elasticity
    const lerpFactor = 0.15;
    
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // dot immediately snaps to coordinates
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });
    
    // Smooth LERP tracking loop running at solid 60fps
    function updateCursorRing() {
      ringX += (mouseX - ringX) * lerpFactor;
      ringY += (mouseY - ringY) * lerpFactor;
      
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      
      requestAnimationFrame(updateCursorRing);
    }
    
    updateCursorRing();
    
    // Hover cursor active triggers
    function setupCursorHoverListeners() {
      const hoverElements = document.querySelectorAll('a, button, .hotspot-trigger');
      hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
          document.body.classList.add('hover-active');
        });
        el.addEventListener('mouseleave', () => {
          document.body.classList.remove('hover-active');
        });
      });
    }
    setTimeout(setupCursorHoverListeners, 200);
  }

  /* ==========================================================================
     2. THREE.JS IMMERSIVE 360° VIRTUAL SHOWROOM TOUR
     ========================================================================== */
  const canvas3D = document.getElementById('showroom3dCanvas');
  
  if (canvas3D) {
    let scene3D, camera3D, renderer3D, controls3D;
    
    // Smooth Walk Parameters (FOV scroll-to-walk transition)
    let targetFov = 75;
    const minFov = 35;
    const maxFov = 90;
    
    function init3DShowroom() {
      // Scene
      scene3D = new THREE.Scene();
      
      // Camera positioned inside center point
      camera3D = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera3D.position.set(0, 0, 0.1);
      
      // WebGL Renderer
      renderer3D = new THREE.WebGLRenderer({
        canvas: canvas3D,
        antialias: true,
        powerPreference: "high-performance"
      });
      renderer3D.setSize(window.innerWidth, window.innerHeight);
      renderer3D.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      
      // 3D Sphere Geometry mapped inside
      const geometry = new THREE.SphereGeometry(500, 60, 40);
      geometry.scale(-1, 1, 1); // Invert geometry faces so texture maps internally
      
      // Texture loading with CORS configuration
      const textureLoader = new THREE.TextureLoader();
      textureLoader.setCrossOrigin('anonymous');
      
      // Load modern luxury stone courtyard equirectangular panorama
      const texture = textureLoader.load('https://threejs.org/examples/textures/2294472375_24a3b8ef46_o.jpg', () => {
        renderer3D.render(scene3D, camera3D);
        
        // Trigger self-drawing blueprint lines once panorama is fully ready
        animateViewfinderBlueprint();
      });
      texture.minFilter = THREE.LinearFilter;
      
      // Material & Mesh creation
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const mesh = new THREE.Mesh(geometry, material);
      scene3D.add(mesh);
      
      // Setup OrbitControls
      controls3D = new OrbitControls(camera3D, renderer3D.domElement);
      controls3D.enableDamping = true;
      controls3D.dampingFactor = 0.05;
      controls3D.enableZoom = false; // Zoom is handled via custom scroll walkthrough below
      controls3D.rotateSpeed = -0.25; // Invert drag mapping for look-around alignment
      
      // Direct wheel mapping to rotate camera horizontally ("move on side")
      window.addEventListener('wheel', (e) => {
        // Horizontal rotation: rotate camera position around Y-axis (0, 1, 0)
        // deltaY scrolls side-to-side
        const rotationAngle = e.deltaY * 0.0018;
        camera3D.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationAngle);
      }, { passive: true });
      
      // Viewfinder self-drawing overlay HUD lines animation on ready
      function animateViewfinderBlueprint() {
        const tourLines = document.querySelectorAll('.tour-blueprint-line');
        tourLines.forEach(line => {
          const length = line.getTotalLength();
          line.style.strokeDasharray = length;
          line.style.strokeDashoffset = length;
        });

        gsap.to(".tour-blueprint-line", {
          strokeDashoffset: 0,
          duration: 2.2,
          ease: "power2.out",
          stagger: 0.1
        });
      }

      // Spatial 3D coordinates vectors for interactive hotspots
      const hotspots = [
        {
          element: document.querySelector('.hotspot-1'),
          position: new THREE.Vector3(-180, -60, -320) // Aurelia Chair coordinates
        },
        {
          element: document.querySelector('.hotspot-2'),
          position: new THREE.Vector3(-80, 220, 240)    // Sienna Pendant coordinates
        },
        {
          element: document.querySelector('.hotspot-3'),
          position: new THREE.Vector3(280, -90, -180)  // Travertine Table coordinates
        }
      ];

      // Custom trailing hover cursor inside WebGL canvas
      hotspots.forEach(hotspot => {
        if (hotspot.element) {
          const trigger = hotspot.element.querySelector('.hotspot-trigger');
          if (trigger) {
            trigger.addEventListener('mouseenter', () => {
              document.body.classList.add('hover-active');
            });
            trigger.addEventListener('mouseleave', () => {
              document.body.classList.remove('hover-active');
            });
          }
        }
      });
      
      // Active render and coordinate projection loop
      function animate3D() {
        requestAnimationFrame(animate3D);
        
        controls3D.update();
        renderer3D.render(scene3D, camera3D);
        
        // Mathematically project 3D Vector coordinates into 2D pixel coordinates
        hotspots.forEach(hotspot => {
          if (!hotspot.element) return;
          
          const position3D = hotspot.position.clone();
          position3D.project(camera3D);
          
          // Z-axis clipping: hide if hotspot point goes behind camera field
          const isBehind = position3D.z > 1;
          
          if (isBehind) {
            hotspot.element.style.display = 'none';
          } else {
            hotspot.element.style.display = 'block';
            
            // Map coordinates range [-1, 1] to pixel window dimensions
            const pixelX = (position3D.x * 0.5 + 0.5) * window.innerWidth;
            const pixelY = (-(position3D.y * 0.5) + 0.5) * window.innerHeight;
            
            hotspot.element.style.transform = `translate3d(${pixelX}px, ${pixelY}px, 0)`;
          }
        });
      }
      
      animate3D();
      
      // Window viewport resize handler
      window.addEventListener('resize', () => {
        camera3D.aspect = window.innerWidth / window.innerHeight;
        camera3D.updateProjectionMatrix();
        renderer3D.setSize(window.innerWidth, window.innerHeight);
      });
    }
    
    // Initialize WebGL scene after assets load
    setTimeout(init3DShowroom, 100);
  }
});
