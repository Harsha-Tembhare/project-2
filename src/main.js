/* ==========================================================================
   ATELIER VERTEX — MODULAR INTERACTION ENGINE
   ========================================================================== */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import VanillaTilt from 'vanilla-tilt';

// Register GreenSock ScrollTrigger plugin natively
gsap.registerPlugin(ScrollTrigger);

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
    const hoverElements = document.querySelectorAll('a, button, .product-card, .hotspot-trigger, input, textarea, .dot-btn');
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        document.body.classList.add('hover-active');
      });
      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('hover-active');
      });
    });
  }

  /* ==========================================================================
     2. FLOATING NAVIGATION BAR SCROLL & MOBILE ACCORDION
     ========================================================================== */
  const header = document.querySelector('.floating-header');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
  
  // Compact navigation bar when scrolling
  const scrollContainer = document.querySelector('.scroll-container');
  if (scrollContainer) {
    scrollContainer.addEventListener('scroll', () => {
      if (scrollContainer.scrollTop > 50) {
        header.style.padding = '18px 4%';
        header.style.backgroundColor = 'rgba(250, 249, 246, 0.9)';
        header.style.backdropFilter = 'blur(12px)';
        header.style.borderBottom = '1px solid var(--border-color)';
      } else {
        header.style.padding = '30px 4%';
        header.style.backgroundColor = 'transparent';
        header.style.backdropFilter = 'none';
        header.style.borderBottom = 'none';
      }
    });
  }

  // Hamburger Toggle
  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('is-active');
      mobileMenu.classList.toggle('is-active');
    });
    
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('is-active');
        mobileMenu.classList.remove('is-active');
      });
    });
  }

  /* ==========================================================================
     3. 3D HERO MOUSE TILT & SCROLL PERSPECTIVE FOLDING
     ========================================================================== */
  const heroSection = document.getElementById('hero');
  const heroVisualCont = document.getElementById('heroVisualFullscreen');
  
  if (heroSection && heroVisualCont && window.innerWidth > 1024) {
    heroSection.addEventListener('mousemove', (e) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      // Coordinates normalized: -0.5 to 0.5
      const normX = (e.clientX / width) - 0.5;
      const normY = (e.clientY / height) - 0.5;
      
      const rotateY = normX * 16;  // Tilt range
      const rotateX = -normY * 16;
      
      gsap.to(heroVisualCont, {
        rotateX: rotateX,
        rotateY: rotateY,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto"
      });
    });
    
    heroSection.addEventListener('mouseleave', () => {
      gsap.to(heroVisualCont, {
        rotateX: 0,
        rotateY: 0,
        duration: 1.2,
        ease: "power2.out",
        overwrite: "auto"
      });
    });
  }

  // GSAP 3D Scroll Folding - pivots backward on scroll down
  if (heroVisualCont) {
    gsap.to(heroVisualCont, {
      rotateX: -32,
      scale: 0.85,
      opacity: 0,
      z: -280,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  gsap.to(".hero-panel-container", {
    yPercent: -15,
    opacity: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero-section",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });

  /* ==========================================================================
     4. INTERSECTION OBSERVER FOR FADE-IN REVEALS
     ========================================================================== */
  const revealOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -60px 0px"
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        
        // Custom scale trigger on Philosophy visual
        if (entry.target.classList.contains('philosophy-section')) {
          const philosophyImg = entry.target.querySelector('.philosophy-img');
          if (philosophyImg) philosophyImg.style.transform = 'scale(1)';
          
          const mask = entry.target.querySelector('.philosophy-img-mask');
          if (mask) mask.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
        }
        
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  document.querySelectorAll('.reveal-el, .reveal-left, .reveal-right, .philosophy-section').forEach(el => {
    revealObserver.observe(el);
  });

  /* ==========================================================================
     5. THREE.JS IMMERSIVE 360° VIRTUAL SHOWROOM TOUR
     ========================================================================== */
  const canvas3D = document.getElementById('showroom3dCanvas');
  
  if (canvas3D) {
    let scene3D, camera3D, renderer3D, controls3D;
    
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
      geometry.scale(-1, 1, 1); // Invert geometry faces
      
      // Texture loading with CORS configuration
      const textureLoader = new THREE.TextureLoader();
      textureLoader.setCrossOrigin('anonymous');
      
      // Load modern luxury stone courtyard equirectangular panorama
      const texture = textureLoader.load('https://threejs.org/examples/textures/2294472375_24a3b8ef46_o.jpg', () => {
        renderer3D.render(scene3D, camera3D);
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
      controls3D.enableZoom = false; // Bypassed for custom scroll walking
      controls3D.rotateSpeed = -0.25; // Drag direction look-around alignment
      
      // GSAP ScrollTrigger Depth Walk (Moves camera zoom forward on scroll down, backward on scroll up)
      gsap.fromTo(camera3D,
        { fov: 85 },
        {
          fov: 42,
          ease: "none",
          scrollTrigger: {
            trigger: "#showroom-3d",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
            onUpdate: () => {
              camera3D.updateProjectionMatrix();
            }
          }
        }
      );

      // Viewfinder self-drawing overlay HUD lines on scroll
      const tourLines = document.querySelectorAll('.tour-blueprint-line');
      tourLines.forEach(line => {
        const length = line.getTotalLength();
        line.style.strokeDasharray = length;
        line.style.strokeDashoffset = length;
      });

      gsap.to(".tour-blueprint-line", {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#showroom-3d",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8
        }
      });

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
          hotspot.element.addEventListener('mouseenter', () => {
            document.body.classList.add('hover-active');
          });
          hotspot.element.addEventListener('mouseleave', () => {
            document.body.classList.remove('hover-active');
          });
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

  /* ==========================================================================
     6. PRODUCT CARDS PARALLAX (VANILLA TILT.JS)
     ========================================================================== */
  const productCards = document.querySelectorAll('.product-card');
  if (productCards.length > 0) {
    VanillaTilt.init(Array.from(productCards), {
      max: 12,
      speed: 400,
      glare: true,
      "max-glare": 0.25,
      scale: 1.02
    });
  }

  /* ==========================================================================
     7. PROCESS TIMELINE & SELF-DRAWING BLUEPRINT
     ========================================================================== */
  const floorPlanSvg = document.getElementById('floorPlanSvg');
  
  if (floorPlanSvg && window.innerWidth > 1024) {
    // Dynamic initialization of blueprint vector stroke dash arrays
    const blueprintLines = floorPlanSvg.querySelectorAll('.blueprint-line');
    blueprintLines.forEach(line => {
      const length = line.getTotalLength();
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;
    });

    // Pinned scroll timeline linked to SVG outline drawing
    const timelineGSAP = gsap.timeline({
      scrollTrigger: {
        trigger: "#timeline",
        start: "top top",
        end: "+=2800",
        pin: true,
        scrub: 1.2,
        anticipatePin: 1
      }
    });

    // Step-by-Step process sequence mapping drawing paths
    timelineGSAP
      // Step 1 -> Step 2
      .to(".step-1", { opacity: 0, y: -40, duration: 1.5 })
      .fromTo(".step-2", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.5 }, "<")
      .to(".floorplan-main-wall", { strokeDashoffset: 0, duration: 2.5 }, "<")
      
      // Step 2 -> Step 3
      .to(".step-2", { opacity: 0, y: -40, duration: 1.5 })
      .fromTo(".step-3", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.5 }, "<")
      .to(".floorplan-inner-wall", { strokeDashoffset: 0, duration: 2.5 }, "<")
      
      // Step 3 -> Step 4
      .to(".step-3", { opacity: 0, y: -40, duration: 1.5 })
      .fromTo(".step-4", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.5 }, "<")
      .to(".floorplan-doors", { strokeDashoffset: 0, duration: 2.5 }, "<")
      .to(".dimension-line", { strokeDashoffset: 0, duration: 1.5 }, "<")
      .to(".blueprint-label", { opacity: 1, stagger: 0.25, duration: 1.2 }, "-=1");
  } else if (floorPlanSvg) {
    // Mobile fallback: draw the lines instantly since snaps are static
    const blueprintLines = floorPlanSvg.querySelectorAll('.blueprint-line');
    blueprintLines.forEach(line => {
      line.style.strokeDashoffset = 0;
    });
    const labels = floorPlanSvg.querySelectorAll('.blueprint-label');
    labels.forEach(label => {
      label.style.opacity = 1;
    });
  }

  /* ==========================================================================
     8. CLIENT TESTIMONIALS SLIDER CAROUSEL
     ========================================================================== */
  const testimonialSlides = document.querySelectorAll('.testimonial-slide');
  const dotBtns = document.querySelectorAll('.dot-btn');
  
  if (testimonialSlides.length > 0 && dotBtns.length > 0) {
    let currentSlide = 0;
    let autoRotateTimer;
    
    function showSlide(index) {
      testimonialSlides.forEach(slide => slide.classList.remove('active'));
      dotBtns.forEach(dot => dot.classList.remove('active'));
      
      testimonialSlides[index].classList.add('active');
      dotBtns[index].classList.add('active');
      currentSlide = index;
    }
    
    function nextSlide() {
      let nextIndex = (currentSlide + 1) % testimonialSlides.length;
      showSlide(nextIndex);
    }
    
    function startTimer() {
      autoRotateTimer = setInterval(nextSlide, 7000); // 7 seconds slide intervals
    }
    
    function resetTimer() {
      clearInterval(autoRotateTimer);
      startTimer();
    }
    
    dotBtns.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showSlide(index);
        resetTimer();
      });
    });
    
    startTimer();
  }
});
