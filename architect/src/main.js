import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

class BlueRoomVisualization {
  constructor() {
    this.init();
    this.createScene();
    this.setupControls();
    this.animate();
    document.getElementById('loading').style.display = 'none';
  }

  init() {
    this.container = document.getElementById('canvas-container');

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(12, 10, 12);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1419);

    window.addEventListener('resize', () => this.onResize());
  }

  createScene() {
    this.createLights();
    this.createRoom();
  }

  createCheckerboardTexture() {
    const canvas = document.createElement('canvas');
    const tilesX = 7;
    const tilesY = 5;
    const tileSize = 128;

    canvas.width = tilesX * tileSize;
    canvas.height = tilesY * tileSize;
    const ctx = canvas.getContext('2d');

    const blue1 = '#3b82f6';
    const blue2 = '#1e40af';

    for (let y = 0; y < tilesY; y++) {
      for (let x = 0; x < tilesX; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? blue1 : blue2;
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    return texture;
  }

  createLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    const directional1 = new THREE.DirectionalLight(0xffffff, 1.0);
    directional1.position.set(8, 12, 8);
    directional1.castShadow = true;
    directional1.shadow.camera.left = -12;
    directional1.shadow.camera.right = 12;
    directional1.shadow.camera.top = 12;
    directional1.shadow.camera.bottom = -12;
    directional1.shadow.mapSize.width = 2048;
    directional1.shadow.mapSize.height = 2048;
    this.scene.add(directional1);

    const directional2 = new THREE.DirectionalLight(0xffffff, 0.3);
    directional2.position.set(-5, 8, -5);
    this.scene.add(directional2);
  }

  createRoom() {
    const roomGroup = new THREE.Group();

    const roomWidth = 14;
    const roomDepth = 10;
    const roomHeight = 4.5;
    const wallThickness = 0.3;

    const blueWallColor = 0x4169e1;

    const floorTexture = this.createCheckerboardTexture();
    const floorGeo = new THREE.BoxGeometry(roomWidth, wallThickness, roomDepth, 1, 1, 1);
    floorGeo.parameters = { width: roomWidth, height: wallThickness, depth: roomDepth };

    const positions = floorGeo.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 2];
      const edgeRadius = 0.3;
      const halfW = roomWidth / 2 - edgeRadius;
      const halfD = roomDepth / 2 - edgeRadius;

      if (Math.abs(x) > halfW && Math.abs(z) > halfD) {
        const signX = Math.sign(x);
        const signZ = Math.sign(z);
        const angle = Math.atan2(Math.abs(z) - halfD, Math.abs(x) - halfW);
        positions[i] = signX * (halfW + Math.cos(angle) * edgeRadius);
        positions[i + 2] = signZ * (halfD + Math.sin(angle) * edgeRadius);
      }
    }
    floorGeo.attributes.position.needsUpdate = true;
    floorGeo.computeVertexNormals();

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTexture,
      roughness: 0.8,
      metalness: 0.1
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = 0;
    floor.receiveShadow = true;
    floor.castShadow = true;
    roomGroup.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: blueWallColor,
      roughness: 0.7,
      metalness: 0.2
    });

    const backWallGeo = new THREE.BoxGeometry(roomWidth, roomHeight, wallThickness);
    const backWall = new THREE.Mesh(backWallGeo, wallMat.clone());
    backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    roomGroup.add(backWall);

    const backTrimGeo = new THREE.BoxGeometry(roomWidth, 0.15, wallThickness + 0.05);
    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const backTrim = new THREE.Mesh(backTrimGeo, whiteTrimMat);
    backTrim.position.set(0, roomHeight, -roomDepth / 2);
    backTrim.castShadow = true;
    roomGroup.add(backTrim);

    const leftWallGeo = new THREE.BoxGeometry(wallThickness, roomHeight, roomDepth);
    const leftWall = new THREE.Mesh(leftWallGeo, wallMat.clone());
    leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    roomGroup.add(leftWall);

    const leftTrimGeo = new THREE.BoxGeometry(wallThickness + 0.05, 0.15, roomDepth);
    const leftTrim = new THREE.Mesh(leftTrimGeo, whiteTrimMat.clone());
    leftTrim.position.set(-roomWidth / 2, roomHeight, 0);
    leftTrim.castShadow = true;
    roomGroup.add(leftTrim);

    const ceilingLight = new THREE.PointLight(0xffffff, 2, 15);
    ceilingLight.position.set(0, roomHeight - 1, 0);
    ceilingLight.castShadow = true;
    roomGroup.add(ceilingLight);

    this.createFloorBorder(roomGroup, roomWidth, roomDepth);
    this.createStaticLEDStrips(roomGroup, roomWidth, roomDepth);
    this.createDeskWithComputer(roomGroup, roomWidth, roomDepth);

    this.scene.add(roomGroup);
  }

  createFloorBorder(roomGroup, roomWidth, roomDepth) {
    const borderHeight = 0.3;
    const borderWidth = 0.4;

    const borderMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.6,
      metalness: 0.3
    });

    const frontBorderGeo = new THREE.BoxGeometry(roomWidth + borderWidth * 2, borderHeight, borderWidth);
    const frontBorder = new THREE.Mesh(frontBorderGeo, borderMat);
    frontBorder.position.set(0, borderHeight / 2, roomDepth / 2 + borderWidth / 2);
    frontBorder.castShadow = true;
    frontBorder.receiveShadow = true;
    roomGroup.add(frontBorder);

    const backBorder = new THREE.Mesh(frontBorderGeo, borderMat.clone());
    backBorder.position.set(0, borderHeight / 2, -roomDepth / 2 - borderWidth / 2);
    backBorder.castShadow = true;
    backBorder.receiveShadow = true;
    roomGroup.add(backBorder);

    const sideBorderGeo = new THREE.BoxGeometry(borderWidth, borderHeight, roomDepth);
    const leftBorder = new THREE.Mesh(sideBorderGeo, borderMat.clone());
    leftBorder.position.set(-roomWidth / 2 - borderWidth / 2, borderHeight / 2, 0);
    leftBorder.castShadow = true;
    leftBorder.receiveShadow = true;
    roomGroup.add(leftBorder);

    const rightBorder = new THREE.Mesh(sideBorderGeo, borderMat.clone());
    rightBorder.position.set(roomWidth / 2 + borderWidth / 2, borderHeight / 2, 0);
    rightBorder.castShadow = true;
    rightBorder.receiveShadow = true;
    roomGroup.add(rightBorder);

  }

  createStaticLEDStrips(roomGroup, roomWidth, roomDepth) {
    const borderOffset = 0.4;
    const borderHeight = 0.15;
    const ledHeight = 0.03;
    const ledWidth = 0.08;

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.8,
      roughness: 0.3
    });

    const frontStripGeo = new THREE.BoxGeometry(roomWidth, ledHeight, ledWidth);
    const frontStrip = new THREE.Mesh(frontStripGeo, ledMat.clone());
    frontStrip.position.set(0, borderHeight + 0.1, roomDepth / 2 + borderOffset);
    roomGroup.add(frontStrip);

    const frontLight = new THREE.PointLight(0xffffff, 1.5, 3);
    frontLight.position.copy(frontStrip.position);
    roomGroup.add(frontLight);

    const backStripGeo = new THREE.BoxGeometry(roomWidth, ledHeight, ledWidth);
    const backStrip = new THREE.Mesh(backStripGeo, ledMat.clone());
    backStrip.position.set(0, borderHeight + 0.1, -roomDepth / 2 - borderOffset);
    roomGroup.add(backStrip);

    const backLight = new THREE.PointLight(0xffffff, 1.5, 3);
    backLight.position.copy(backStrip.position);
    roomGroup.add(backLight);

    const leftStripGeo = new THREE.BoxGeometry(ledWidth, ledHeight, roomDepth);
    const leftStrip = new THREE.Mesh(leftStripGeo, ledMat.clone());
    leftStrip.position.set(-roomWidth / 2 - borderOffset, borderHeight + 0.1, 0);
    roomGroup.add(leftStrip);

    const leftLight = new THREE.PointLight(0xffffff, 1.5, 3);
    leftLight.position.copy(leftStrip.position);
    roomGroup.add(leftLight);

    const rightStripGeo = new THREE.BoxGeometry(ledWidth, ledHeight, roomDepth);
    const rightStrip = new THREE.Mesh(rightStripGeo, ledMat.clone());
    rightStrip.position.set(roomWidth / 2 + borderOffset, borderHeight + 0.1, 0);
    roomGroup.add(rightStrip);

    const rightLight = new THREE.PointLight(0xffffff, 1.5, 3);
    rightLight.position.copy(rightStrip.position);
    roomGroup.add(rightLight);
  }

  createDeskWithComputer(roomGroup, roomWidth, roomDepth) {
    const deskWidth = 1.8;
    const deskDepth = 3.0;
    const deskHeight = 0.05;
    const deskLegHeight = 0.75;
    const floorHeight = 0.3;
    const deskPosX = -5.0;
    const deskPosZ = 0.5;
    const deskTopY = floorHeight + deskLegHeight;

    const modernDeskMat = new THREE.MeshStandardMaterial({
      color: 0xf5f5f5,
      roughness: 0.3,
      metalness: 0.6
    });

    const deskTopGeo = new THREE.BoxGeometry(deskWidth, deskHeight, deskDepth);
    const deskTop = new THREE.Mesh(deskTopGeo, modernDeskMat);
    deskTop.position.set(deskPosX, deskTopY, deskPosZ);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    roomGroup.add(deskTop);

    const legGeo = new THREE.CylinderGeometry(0.06, 0.06, deskLegHeight, 16);
    const modernLegMat = new THREE.MeshStandardMaterial({
      color: 0xd0d0d0,
      roughness: 0.4,
      metalness: 0.7
    });

    const legPositions = [
      [-deskWidth / 2 + 0.15, -deskDepth / 2 + 0.15],
      [deskWidth / 2 - 0.15, -deskDepth / 2 + 0.15],
      [-deskWidth / 2 + 0.15, deskDepth / 2 - 0.15],
      [deskWidth / 2 - 0.15, deskDepth / 2 - 0.15]
    ];

    legPositions.forEach(([offsetX, offsetZ]) => {
      const leg = new THREE.Mesh(legGeo, modernLegMat.clone());
      leg.position.set(
        deskPosX + offsetX,
        floorHeight + deskLegHeight / 2,
        deskPosZ + offsetZ
      );
      leg.castShadow = true;
      leg.receiveShadow = true;
      roomGroup.add(leg);
    });

    const monitorWidth = 1.4;
    const monitorHeight = 0.8;
    const monitorDepth = 0.04;
    const monitorStandHeight = 0.15;

    const modernMonitorMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.3,
      metalness: 0.7
    });

    const standGeo = new THREE.CylinderGeometry(0.15, 0.2, monitorStandHeight, 16);
    const stand = new THREE.Mesh(standGeo, modernMonitorMat);
    stand.position.set(
      deskPosX + deskWidth / 2 - 0.4,
      deskTopY + deskHeight + monitorStandHeight / 2,
      deskPosZ
    );
    stand.castShadow = true;
    stand.receiveShadow = true;
    roomGroup.add(stand);

    const monitorGeo = new THREE.BoxGeometry(monitorDepth, monitorHeight, monitorWidth);
    const monitor = new THREE.Mesh(monitorGeo, modernMonitorMat);
    monitor.position.set(
      deskPosX + deskWidth / 2 - 0.4,
      deskTopY + deskHeight + monitorStandHeight + monitorHeight / 2,
      deskPosZ
    );
    monitor.castShadow = true;
    monitor.receiveShadow = true;
    roomGroup.add(monitor);

    const screenGeo = new THREE.BoxGeometry(0.01, monitorHeight - 0.08, monitorWidth - 0.08);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a2a,
      emissive: 0x4a9eff,
      emissiveIntensity: 0.7,
      roughness: 0.1,
      metalness: 0.2
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(
      deskPosX + deskWidth / 2 - 0.42,
      deskTopY + deskHeight + monitorStandHeight + monitorHeight / 2,
      deskPosZ
    );
    roomGroup.add(screen);

    const screenLight = new THREE.PointLight(0x4a9eff, 1.5, 3);
    screenLight.position.set(
      deskPosX + deskWidth / 2 - 0.5,
      deskTopY + deskHeight + monitorStandHeight + monitorHeight / 2,
      deskPosZ
    );
    roomGroup.add(screenLight);

    const keyboardWidth = 0.9;
    const keyboardDepth = 0.35;
    const keyboardHeight = 0.025;

    const modernKeyboardMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a2a,
      roughness: 0.4,
      metalness: 0.5
    });
    const keyboardGeo = new THREE.BoxGeometry(keyboardWidth, keyboardHeight, keyboardDepth);
    const keyboard = new THREE.Mesh(keyboardGeo, modernKeyboardMat);
    keyboard.position.set(
      deskPosX - 0.2,
      deskTopY + deskHeight + keyboardHeight / 2 + 0.01,
      deskPosZ
    );
    keyboard.castShadow = true;
    keyboard.receiveShadow = true;
    roomGroup.add(keyboard);

    const mouseWidth = 0.12;
    const mouseDepth = 0.08;
    const mouseHeight = 0.045;

    const modernMouseMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.3,
      metalness: 0.6
    });
    const mouseGeo = new THREE.BoxGeometry(mouseWidth, mouseHeight, mouseDepth);
    const mouse = new THREE.Mesh(mouseGeo, modernMouseMat);
    mouse.position.set(
      deskPosX - 0.2,
      deskTopY + deskHeight + mouseHeight / 2 + 0.01,
      deskPosZ + 0.4
    );
    mouse.castShadow = true;
    mouse.receiveShadow = true;
    roomGroup.add(mouse);

    const cpuWidth = 0.22;
    const cpuHeight = 0.38;
    const cpuDepth = 0.42;

    const cpuCaseMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.4,
      metalness: 0.6
    });
    const cpuGeo = new THREE.BoxGeometry(cpuWidth, cpuHeight, cpuDepth);
    const cpuCase = new THREE.Mesh(cpuGeo, cpuCaseMat);
    cpuCase.position.set(
      deskPosX + deskWidth / 2 - 0.3,
      deskTopY + deskHeight + cpuHeight / 2,
      deskPosZ - deskDepth / 2 + 0.35
    );
    cpuCase.castShadow = true;
    cpuCase.receiveShadow = true;
    roomGroup.add(cpuCase);

    const cpuPanelMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      roughness: 0.2,
      metalness: 0.8
    });
    const cpuPanelGeo = new THREE.BoxGeometry(0.01, cpuHeight - 0.05, cpuDepth - 0.05);
    const cpuPanel = new THREE.Mesh(cpuPanelGeo, cpuPanelMat);
    cpuPanel.position.set(
      deskPosX + deskWidth / 2 - 0.3 - cpuWidth / 2 - 0.005,
      deskTopY + deskHeight + cpuHeight / 2,
      deskPosZ - deskDepth / 2 + 0.35
    );
    roomGroup.add(cpuPanel);

    const ledStripGeo = new THREE.BoxGeometry(0.01, 0.015, cpuDepth - 0.08);
    const ledStripMat = new THREE.MeshStandardMaterial({
      color: 0xff00ff,
      emissive: 0xff00ff,
      emissiveIntensity: 1.0,
      roughness: 0.2
    });
    const ledStrip = new THREE.Mesh(ledStripGeo, ledStripMat);
    ledStrip.position.set(
      deskPosX + deskWidth / 2 - 0.3 - cpuWidth / 2 - 0.008,
      deskTopY + deskHeight + cpuHeight - 0.08,
      deskPosZ - deskDepth / 2 + 0.35
    );
    roomGroup.add(ledStrip);

    const cpuLight = new THREE.PointLight(0xff00ff, 0.8, 2);
    cpuLight.position.set(
      deskPosX + deskWidth / 2 - 0.4,
      deskTopY + deskHeight + cpuHeight - 0.08,
      deskPosZ - deskDepth / 2 + 0.35
    );
    roomGroup.add(cpuLight);
  }

  setupControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enableRotate = false;
    this.controls.enablePan = true;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: null
    };
    this.controls.minDistance = 8;
    this.controls.maxDistance = 35;
    this.controls.maxPolarAngle = Math.PI / 2.2;
    this.controls.target.set(0, 2, 0);

    document.getElementById('reset-view').addEventListener('click', () => {
      this.camera.position.set(12, 10, 12);
      this.controls.target.set(0, 2, 0);
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (this.controls) this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

new BlueRoomVisualization();
