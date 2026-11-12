import * as THREE from 'three';
import { graphData, DEPTS, TOKENS } from './graph-data.js';

export class BrainVisualization {
  constructor(scene, darkMode = false) {
    this.scene = scene;
    this.darkMode = darkMode;
    this.time = 0;
    this.pulsePhases = [];

    graphData.nodes.forEach(() => {
      this.pulsePhases.push(Math.random() * Math.PI * 2);
    });

    this.init();
  }

  init() {
    this.createGlowingSphere();
    this.createOrbitalRings();
    this.createParticleField();
    this.createBrainLabel();
  }

  createGlowingSphere() {
    const sphereGeo = new THREE.SphereGeometry(3, 32, 32);

    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      emissive: 0x00aaff,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.6,
      shininess: 100
    });

    this.sphere = new THREE.Mesh(sphereGeo, sphereMat);
    this.sphere.position.set(0, 5, 0);
    this.scene.add(this.sphere);

    const glowGeo = new THREE.SphereGeometry(4.5, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide
    });

    this.glow = new THREE.Mesh(glowGeo, glowMat);
    this.glow.position.copy(this.sphere.position);
    this.scene.add(this.glow);

    const pointLight = new THREE.PointLight(0x00ffff, 2, 50);
    pointLight.position.copy(this.sphere.position);
    this.scene.add(pointLight);
    this.brainLight = pointLight;
  }

  createOrbitalRings() {
    this.rings = [];
    const ringCount = 3;

    for (let i = 0; i < ringCount; i++) {
      const radius = 5 + i * 2;
      const geometry = new THREE.RingGeometry(radius - 0.1, radius + 0.1, 64);
      const material = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.3 - i * 0.08,
        side: THREE.DoubleSide
      });

      const ring = new THREE.Mesh(geometry, material);
      ring.position.set(0, 5, 0);
      ring.rotation.x = Math.PI / 2;

      this.scene.add(ring);
      this.rings.push({
        mesh: ring,
        baseRotation: Math.random() * Math.PI * 2,
        speed: 0.1 + i * 0.05
      });
    }
  }

  createParticleField() {
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 4 + Math.random() * 3;
      const height = (Math.random() - 0.5) * 4;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 5 + height;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  createBrainLabel() {
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(15, 20, 35, 0.85)';
    ctx.roundRect(0, 0, 500, 140, 12);
    ctx.fill();

    ctx.fillStyle = '#00ffff';
    ctx.fillRect(0, 0, 6, 140);

    const iconX = 38;
    const iconY = 70;
    ctx.beginPath();
    ctx.arc(iconX, iconY, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.fill();
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('THE BRAIN', 75, 60);

    ctx.font = '22px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('1,842 notes  ·  shared memory', 75, 95);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true
    });

    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(0, 12, 0);
    sprite.scale.set(8.5, 2.4, 1);
    this.scene.add(sprite);
    this.brainLabel = sprite;
  }

  update(deltaTime) {
    this.time += deltaTime;

    if (this.sphere) {
      const pulse = Math.sin(this.time * 2) * 0.15 + 1;
      this.sphere.scale.set(pulse, pulse, pulse);
      this.sphere.material.emissiveIntensity = 0.6 + Math.sin(this.time * 3) * 0.2;
    }

    if (this.glow) {
      const glowPulse = Math.sin(this.time * 1.5) * 0.1 + 1;
      this.glow.scale.set(glowPulse, glowPulse, glowPulse);
      this.glow.material.opacity = 0.1 + Math.sin(this.time * 2) * 0.05;
    }

    if (this.brainLight) {
      this.brainLight.intensity = 2 + Math.sin(this.time * 4) * 0.5;
    }

    this.rings.forEach(ring => {
      ring.mesh.rotation.z = ring.baseRotation + this.time * ring.speed;
    });

    if (this.particles) {
      this.particles.rotation.y = this.time * 0.1;
    }
  }

  setDarkMode(enabled) {
    this.darkMode = enabled;
  }

  addGlint(nodeId) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, '#00ffff');
    gradient.addColorStop(0.5, '#00ffff80');
    gradient.addColorStop(1, '#00ffff00');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(0, 5, 0);
    sprite.scale.set(2, 2, 1);

    this.scene.add(sprite);

    const startTime = Date.now();
    const duration = 2000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;

      if (progress < 1) {
        sprite.scale.set(2 + progress * 4, 2 + progress * 4, 1);
        sprite.material.opacity = 1 - progress;
        requestAnimationFrame(animate);
      } else {
        this.scene.remove(sprite);
        sprite.material.dispose();
        sprite.material.map.dispose();
      }
    };

    animate();
  }

  dispose() {
    if (this.sphere) {
      this.scene.remove(this.sphere);
      this.sphere.geometry.dispose();
      this.sphere.material.dispose();
    }
    if (this.glow) {
      this.scene.remove(this.glow);
      this.glow.geometry.dispose();
      this.glow.material.dispose();
    }
    this.rings.forEach(ring => {
      this.scene.remove(ring.mesh);
      ring.mesh.geometry.dispose();
      ring.mesh.material.dispose();
    });
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      this.particles.material.dispose();
    }
  }
}
