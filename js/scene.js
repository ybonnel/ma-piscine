import * as THREE from 'three';
import {
  createTerraceTileTexture,
  createStoneWallTexture,
  createWoodTexture,
  createSlattedCoverTexture,
  createGravelTexture,
  createEarthTexture,
  createGrassTexture,
  createRoofTileTexture,
  createPlasterTexture,
  createPoolLinerTexture,
  createCanisseTextures,
} from './textures.js';

export function buildPoolScene(scene) {
  const root = new THREE.Group();
  root.name = 'PiscineTerrasseRoot';
  scene.add(root);

  // Textures
  const tileTex = createTerraceTileTexture(6, 10);
  const terraceExtTileTex = createTerraceTileTexture(5.5, 1.15);
  const walkwayTileTex = createTerraceTileTexture(5, 1.2);
  const stoneTex = createStoneWallTexture(5, 1.4);
  const woodPergolaTex = createWoodTexture('#a78254', 1, 3);
  const woodCopingTex = createWoodTexture('#b6a58e', 1, 6);
  const coverTex = createSlattedCoverTexture(1, 22);
  const gravelTex = createGravelTexture(1.5, 16);
  const gravelEndTex = createGravelTexture(10, 1.5);
  const earthTex = createEarthTexture(10, 10);
  const grassTex = createGrassTexture(12, 12);
  const roofTex = createRoofTileTexture(6, 4);
  const plasterTex = createPlasterTexture('#dcd7c9', 2, 2);
  const linerTex = createPoolLinerTexture(4, 9);

  // Shared materials
  const matTerrace = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72, metalness: 0.04 });
  const matTerraceExt = new THREE.MeshStandardMaterial({ map: terraceExtTileTex, roughness: 0.72, metalness: 0.04 });
  const matWalkway = new THREE.MeshStandardMaterial({ map: walkwayTileTex, roughness: 0.72, metalness: 0.04 });
  const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.92, metalness: 0.02 });
  const matDressedStone = new THREE.MeshStandardMaterial({ color: 0xc8bfa8, roughness: 0.85 });
  const matWood = new THREE.MeshStandardMaterial({ map: woodPergolaTex, roughness: 0.78, metalness: 0.03 });
  const matCoping = new THREE.MeshStandardMaterial({ map: woodCopingTex, roughness: 0.65, metalness: 0.04 });
  const matGravel = new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.95 });
  const matGravelEnd = new THREE.MeshStandardMaterial({ map: gravelEndTex, roughness: 0.95 });
  const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.55, metalness: 0.5 });
  const matAluminium = new THREE.MeshStandardMaterial({ color: 0xd0d4da, roughness: 0.32, metalness: 0.78 });
  const matRollerStand = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.45, metalness: 0.15 });
  const matPlaster = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88 });
  const matRoof = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.86 });
  const matLiner = new THREE.MeshStandardMaterial({ map: linerTex, roughness: 0.4, metalness: 0.05 });

  // Ground material (swappable between current earth and future lawn)
  const matMainGround = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.96, metalness: 0.0 });
  const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 });

  // Helper to create positioned box
  function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  // =========================================================================
  // 1. TERRAIN WITH CUTOUT FOR 4m x 9m POOL
  // =========================================================================
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'Terrain';
  root.add(terrainGroup);

  const groundShape = new THREE.Shape();
  groundShape.moveTo(-18, -18);
  groundShape.lineTo(18, -18);
  groundShape.lineTo(18, 18);
  groundShape.lineTo(-18, 18);
  groundShape.closePath();

  // Exact 4.0m x 9.0m pool cutout (X: -2..2, Z: -4.5..4.5)
  // Note: When rotated -PI/2 around X, shape (x, y) maps to world (x, 0, -y)
  const poolHole = new THREE.Path();
  poolHole.moveTo(-2.0, -4.5);
  poolHole.lineTo(2.0, -4.5);
  poolHole.lineTo(2.0, 4.5);
  poolHole.lineTo(-2.0, 4.5);
  poolHole.closePath();
  groundShape.holes.push(poolHole);

  const groundGeo = new THREE.ShapeGeometry(groundShape);
  // Normalize UVs so texture repeats nicely in meters
  const posAttr = groundGeo.attributes.position;
  const uvAttr = groundGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, (posAttr.getX(i) + 18) / 36, (posAttr.getY(i) + 18) / 36);
  }
  const mainGround = new THREE.Mesh(groundGeo, matMainGround);
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.receiveShadow = true;
  mainGround.name = 'SolPrincipal';
  terrainGroup.add(mainGround);

  // Existing grass strips on the outer edges (-X fence side and far -Z/+X lawn)
  const grassStripRight = addBox(terrainGroup, 3.2, 0.015, 22, -6.2, 0.005, -0.5, matGrass, false, true);
  grassStripRight.name = 'PelouseBordDroit';
  const grassFarLeft = addBox(terrainGroup, 7.5, 0.015, 6.5, 5.8, 0.005, -8.5, matGrass, false, true);
  grassFarLeft.name = 'PelouseFondGauche';

  // =========================================================================
  // 2. POOL BASIN (4.0m x 9.0m, depth 1.5m) + ANIMATED WATER + ROLLER COVER
  // =========================================================================
  const poolGroup = new THREE.Group();
  poolGroup.name = 'Piscine_4x9m';
  root.add(poolGroup);

  const PW = 4.0;
  const PL = 9.0;
  const PD = 1.5;

  // Basin floor & 4 interior walls
  addBox(poolGroup, PW, 0.1, PL, 0, -PD - 0.05, 0, matLiner, false, true);
  addBox(poolGroup, 0.15, PD, PL, -PW / 2 - 0.075, -PD / 2, 0, matLiner, false, true);
  addBox(poolGroup, 0.15, PD, PL, PW / 2 + 0.075, -PD / 2, 0, matLiner, false, true);
  addBox(poolGroup, PW, PD, 0.15, 0, -PD / 2, -PL / 2 - 0.075, matLiner, false, true);
  addBox(poolGroup, PW, PD, 0.15, 0, -PD / 2, PL / 2 + 0.075, matLiner, false, true);

  // Underwater corner steps at +Z end
  for (let s = 0; s < 4; s++) {
    const stepH = 0.28;
    const stepD = 0.32;
    addBox(
      poolGroup,
      1.7,
      stepH * (4 - s),
      stepD,
      PW / 2 - 0.85,
      -PD + (stepH * (4 - s)) / 2,
      PL / 2 - 0.16 - s * stepD,
      matLiner,
      false,
      true
    );
  }

  // Animated water mesh
  const waterGeo = new THREE.PlaneGeometry(PW - 0.04, PL - 0.04, 24, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x26b6d4,
    roughness: 0.12,
    metalness: 0.08,
    transmission: 0.45,
    transparent: true,
    opacity: 0.82,
    ior: 1.333,
    reflectivity: 0.7,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -0.11, 0);
  waterMesh.receiveShadow = true;
  waterMesh.name = 'EauPiscine';
  poolGroup.add(waterMesh);

  // Underwater LED pool lights (activated at dusk/night)
  const poolLight1 = new THREE.PointLight(0x38e4ff, 0, 10, 1.5);
  poolLight1.position.set(1.7, -0.6, -2.0);
  poolGroup.add(poolLight1);
  const poolLight2 = new THREE.PointLight(0x38e4ff, 0, 10, 1.5);
  poolLight2.position.set(1.7, -0.6, 2.0);
  poolGroup.add(poolLight2);

  // Wood-look coping (margelles 30cm wide around 4 sides)
  const copingW = 0.3;
  const copingH = 0.05;
  addBox(poolGroup, copingW, copingH, PL + copingW * 2, PW / 2 + copingW / 2, copingH / 2, 0, matCoping);
  addBox(poolGroup, copingW, copingH, PL + copingW * 2, -PW / 2 - copingW / 2, copingH / 2, 0, matCoping);
  addBox(poolGroup, PW, copingH, copingW, 0, copingH / 2, -PL / 2 - copingW / 2, matCoping);
  addBox(poolGroup, PW, copingH, copingW, 0, copingH / 2, PL / 2 + copingW / 2, matCoping);

  // Dark grey drainage slot between coping and terrace (+X side)
  addBox(poolGroup, 0.08, 0.046, 7.5, 2.34, 0.023, 1.05, matDarkMetal, false, true);

  // White decorative gravel strips (-X, -Z, and +X gap near roller) + black steel edging
  const gravW = 0.38;
  // -X gravel
  addBox(poolGroup, gravW, 0.035, PL + copingW * 2 + gravW, -2.3 - gravW / 2, 0.0175, -gravW / 2, matGravel, false, true);
  // -Z gravel
  addBox(poolGroup, PW + copingW * 2, 0.035, gravW, 0, 0.0175, -4.8 - gravW / 2, matGravelEnd, false, true);
  // +X gravel between roller and terrace start
  addBox(poolGroup, gravW, 0.035, 2.48, 2.3 + gravW / 2, 0.0175, -3.94, matGravel, false, true);

  // Black steel lawn edging
  addBox(poolGroup, 0.025, 0.055, PL + copingW * 2 + gravW, -2.69, 0.0275, -gravW / 2, matDarkMetal);
  addBox(poolGroup, PW + copingW * 2 + gravW * 2, 0.055, 0.025, 0, 0.0275, -5.19, matDarkMetal);
  addBox(poolGroup, 0.025, 0.055, 2.5, 2.69, 0.0275, -3.94, matDarkMetal);

  // Skimmer lid near -Z
  addBox(poolGroup, 0.24, 0.052, 0.24, -2.15, 0.026, -3.6, matRollerStand, false, true);

  // Above-ground pool roller (enrouleur hors-sol) at Z = -4.65
  const rollerGroup = new THREE.Group();
  rollerGroup.name = 'VoletRoulant';
  poolGroup.add(rollerGroup);

  const rollerZ = -4.65;
  const rollerY = 0.42;

  // Tapered end stands
  function makeRollerStand(xPos) {
    const stand = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.16, 0);
    shape.lineTo(0.16, 0);
    shape.lineTo(0.09, 0.48);
    shape.lineTo(-0.09, 0.48);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
    geo.center();
    const mesh = new THREE.Mesh(geo, matRollerStand);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(xPos, 0.29, rollerZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    stand.add(mesh);
    return stand;
  }
  rollerGroup.add(makeRollerStand(-2.14));
  rollerGroup.add(makeRollerStand(2.14));

  // Brushed aluminium axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 4.24, 24), matAluminium);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, rollerY, rollerZ);
  axle.castShadow = true;
  rollerGroup.add(axle);

  // Rolled-up slat drum (scales up when cover opens)
  const matCover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.52, metalness: 0.05 });
  const rolledDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 3.92, 24), matCover);
  rolledDrum.rotation.z = Math.PI / 2;
  rolledDrum.position.set(0, rollerY, rollerZ);
  rolledDrum.castShadow = true;
  rollerGroup.add(rolledDrum);

  // Floating white PVC slatted cover (animated scale Z from -Z roller end)
  const coverFullLen = PL - 0.06;
  const coverGeo = new THREE.BoxGeometry(PW - 0.06, 0.032, coverFullLen);
  // Shift geometry so local Z=0 is at the roller (-Z) edge
  coverGeo.translate(0, 0, coverFullLen / 2);
  const coverMesh = new THREE.Mesh(coverGeo, matCover);
  coverMesh.position.set(0, -0.055, -PL / 2 + 0.03);
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  coverMesh.name = 'TablierVolet';
  rollerGroup.add(coverMesh);

  // 3 black locking straps connecting roller axle down to cover
  const strapGroup = new THREE.Group();
  for (const sx of [-1.25, 0, 1.25]) {
    const strap = addBox(strapGroup, 0.04, 0.5, 0.015, sx, 0.18, -4.56, matDarkMetal, true, false);
    strap.rotation.x = -0.32;
  }
  rollerGroup.add(strapGroup);

  // =========================================================================
  // 3. TERRACE & WRAP-AROUND WALKWAY (Dalles grès cérame beige clair)
  // =========================================================================
  const terraceGroup = new THREE.Group();
  terraceGroup.name = 'Terrasse';
  root.add(terraceGroup);

  // Main terrace: X from +2.38 to +7.40 (5.02m), Z from -2.70 to +5.70 (8.40m)
  addBox(terraceGroup, 5.02, 0.05, 8.40, 4.89, 0.025, 1.50, matTerrace, false, true);

  // Protruding +Z pergola terrace extension: X from +2.75 to +7.40 (4.65m), Z from +5.70 to +6.65 (0.95m)
  addBox(terraceGroup, 4.65, 0.05, 0.95, 5.075, 0.025, 6.175, matTerraceExt, false, true);

  // +Z tiled walkway wrapping around pool end: X from -2.30 to +2.38 (4.68m), Z from +4.80 to +5.70 (0.90m)
  addBox(terraceGroup, 4.68, 0.05, 0.90, 0.04, 0.025, 5.25, matWalkway, false, true);

  // Thin white gravel strip + dark anthracite retaining curb along +X edge of terrace (Z: -2.70..+6.65)
  addBox(terraceGroup, 0.25, 0.035, 9.35, 7.525, 0.0175, 1.975, matGravel, false, true);
  addBox(terraceGroup, 0.09, 0.14, 9.41, 7.68, 0.07, 1.975, matDarkMetal, true, true);
  // Dark edging along -Z terrace edge
  addBox(terraceGroup, 5.06, 0.06, 0.05, 4.90, 0.03, -2.72, matDarkMetal, false, true);

  // =========================================================================
  // 4. WOODEN PERGOLA (3.5m x 4.4m on terrace)
  // =========================================================================
  const pergolaGroup = new THREE.Group();
  pergolaGroup.name = 'PergolaBois';
  root.add(pergolaGroup);

  const pgX1 = 3.1;
  const pgX2 = 6.6;
  const pgZ1 = 1.2;
  const pgZ2 = 5.6;
  const pgH = 2.48;
  const postSize = 0.14;
  const pgCenterX = (pgX1 + pgX2) / 2;
  const pgCenterZ = (pgZ1 + pgZ2) / 2;
  const pgW = pgX2 - pgX1;
  const pgL = pgZ2 - pgZ1;

  // 4 square posts + galvanized base shoes + 45-degree corner braces
  const postCoords = [
    [pgX1, pgZ1, 1, 1],
    [pgX2, pgZ1, -1, 1],
    [pgX1, pgZ2, 1, -1],
    [pgX2, pgZ2, -1, -1],
  ];

  for (const [px, pz, dx, dz] of postCoords) {
    // Metal shoe
    addBox(pergolaGroup, 0.16, 0.08, 0.16, px, 0.09, pz, matDarkMetal);
    // Vertical post
    addBox(pergolaGroup, postSize, pgH, postSize, px, 0.05 + pgH / 2, pz, matWood);

    // 45° brace along X
    const braceX = addBox(pergolaGroup, 0.68, 0.09, 0.09, px + dx * 0.25, 0.05 + pgH - 0.34, pz, matWood);
    braceX.rotation.z = dx * (Math.PI / 4);

    // 45° brace along Z
    const braceZ = addBox(pergolaGroup, 0.09, 0.09, 0.68, px, 0.05 + pgH - 0.34, pz + dz * 0.25, matWood);
    braceZ.rotation.x = -dz * (Math.PI / 4);
  }

  // Perimeter top fascia beams
  const beamY = 0.05 + pgH - 0.06;
  addBox(pergolaGroup, pgW + 0.36, 0.18, 0.10, pgCenterX, beamY, pgZ1, matWood);
  addBox(pergolaGroup, pgW + 0.36, 0.18, 0.10, pgCenterX, beamY, pgZ2, matWood);
  addBox(pergolaGroup, 0.10, 0.18, pgL + 0.36, pgX1, beamY, pgCenterZ, matWood);
  addBox(pergolaGroup, 0.10, 0.18, pgL + 0.36, pgX2, beamY, pgCenterZ, matWood);

  // 8 parallel transverse roof rafters running along X
  const rafterCount = 8;
  for (let i = 0; i < rafterCount; i++) {
    const rz = pgZ1 + 0.35 + (i / (rafterCount - 1)) * (pgL - 0.70);
    addBox(pergolaGroup, pgW + 0.14, 0.13, 0.07, pgCenterX, beamY + 0.02, rz, matWood);
  }

  // Canisse (natural woven reed/bamboo mat) pergola roof resting over the rafters
  const canisseGroup = new THREE.Group();
  canisseGroup.name = 'ToitCanisse';
  canisseGroup.visible = true;
  pergolaGroup.add(canisseGroup);

  const canisseTex = createCanisseTextures(2.4, 2.6);
  const matCanisse = new THREE.MeshStandardMaterial({
    map: canisseTex.map,
    alphaMap: canisseTex.alphaMap,
    bumpMap: canisseTex.bumpMap,
    bumpScale: 0.032,
    alphaTest: 0.42,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Deterministic pseudo-random generator for organic reed irregularities
  let cSeed = 4242;
  const cRand = () => {
    cSeed = (cSeed * 16807) % 2147483647;
    return (cSeed - 1) / 2147483646;
  };

  // Two slightly overlapping natural canisse rolls draped over the 8 transverse rafters
  const canisseSpanX = pgW + 0.28;
  const canisseSpanZ = pgL + 0.30;
  const canisseY = beamY + 0.095;
  const rafterZPositions = [];
  for (let i = 0; i < rafterCount; i++) {
    rafterZPositions.push(pgZ1 + 0.35 + (i / (rafterCount - 1)) * (pgL - 0.70));
  }

  const rollOverlap = 0.14;
  const rollW = canisseSpanX / 2 + rollOverlap / 2;
  const rollCentersX = [
    pgCenterX - canisseSpanX / 4 + rollOverlap / 4,
    pgCenterX + canisseSpanX / 4 - rollOverlap / 4,
  ];

  rollCentersX.forEach((rcx, idx) => {
    const geo = new THREE.PlaneGeometry(rollW, canisseSpanZ, 36, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const lx = pos.getX(v);
      const lz = pos.getZ(v);
      const worldZ = pgCenterZ + lz;
      // Gentle natural sag (~1.6 cm) between rafters while resting flush on top of each rafter
      let minDist = 10;
      for (const rz of rafterZPositions) {
        const d = Math.abs(worldZ - rz);
        if (d < minDist) minDist = d;
      }
      const sag = -Math.min(0.018, minDist * minDist * 0.16);
      const ripple = Math.sin(lx * 9.5 + idx * 1.7) * 0.004 + Math.cos(lz * 6.2) * 0.003;
      pos.setY(v, sag + ripple);
    }
    geo.computeVertexNormals();
    const matMesh = new THREE.Mesh(geo, matCanisse);
    matMesh.position.set(rcx, canisseY + idx * 0.012, pgCenterZ);
    matMesh.castShadow = true;
    matMesh.receiveShadow = true;
    canisseGroup.add(matMesh);
  });

  // Irregular overhanging natural reed tips along the front & back edges for an authentic organic silhouette
  const tipMats = [
    new THREE.MeshStandardMaterial({ color: 0xcab07c, roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0xb0925c, roughness: 0.94 }),
    new THREE.MeshStandardMaterial({ color: 0xd9c292, roughness: 0.90 }),
  ];
  const tipGeo = new THREE.CylinderGeometry(0.0055, 0.004, 0.16, 5);
  tipGeo.rotateX(Math.PI / 2);
  for (const edgeSign of [-1, 1]) {
    const baseZ = pgCenterZ + edgeSign * (canisseSpanZ / 2 - 0.02);
    for (let t = 0; t < 78; t++) {
      const tx = pgX1 - 0.13 + (t / 77) * (canisseSpanX - 0.02) + (cRand() - 0.5) * 0.015;
      const protrude = 0.02 + cRand() * 0.09;
      const tip = new THREE.Mesh(tipGeo, tipMats[t % tipMats.length]);
      tip.position.set(tx, canisseY - 0.008 + (cRand() - 0.5) * 0.01, baseZ + edgeSign * protrude * 0.5);
      tip.scale.set(0.75 + cRand() * 0.5, 0.75 + cRand() * 0.5, 0.55 + cRand() * 0.75);
      tip.rotation.x = edgeSign * (0.04 + cRand() * 0.12);
      tip.rotation.y = (cRand() - 0.5) * 0.08;
      tip.castShadow = true;
      canisseGroup.add(tip);
    }
  }

  // Warm pergola string lights (guirlande guinguette - lights up at dusk/night)
  const pergolaLights = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d1,
    emissive: 0xffb347,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const bx = pgX1 + 0.2 + t * (pgW - 0.4);
    const sag = Math.sin(t * Math.PI) * 0.14;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), bulbMat);
    bulb.position.set(bx, beamY - 0.15 - sag, pgCenterZ);
    pergolaGroup.add(bulb);
  }
  const pergolaGlow = new THREE.PointLight(0xffb85c, 0, 11, 1.4);
  pergolaGlow.position.set(pgCenterX, beamY - 0.3, pgCenterZ);
  pergolaGroup.add(pergolaGlow);
  pergolaLights.push(pergolaGlow);

  // =========================================================================
  // 5. STEPPING STONES (PAS JAPONAIS) & BLACK-COVERED PARASOL
  // =========================================================================
  const stepsGroup = new THREE.Group();
  stepsGroup.name = 'PasJaponais';
  root.add(stepsGroup);

  // Path 1: 5 large rectangular beige slabs angling from -X/+Z walkway corner to white door
  for (let i = 0; i < 5; i++) {
    addBox(stepsGroup, 0.78, 0.04, 0.56, -1.92 - i * 0.18, 0.02, 6.08 + i * 0.68, matWalkway, false, true);
  }

  // Path 2: 3 smaller square slabs aligned with +X pool edge, leading from +Z walkway to black parasol
  for (let i = 0; i < 3; i++) {
    addBox(stepsGroup, 0.50, 0.04, 0.50, 2.05, 0.02, 6.08 + i * 0.72, matWalkway, false, true);
  }

  // Black-covered folded cantilever parasol + white gravel circle + low stone retaining wall
  const parasolGroup = new THREE.Group();
  parasolGroup.name = 'ParasolPlie';
  const gravelCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 24), matGravelEnd);
  gravelCircle.position.set(2.05, 0.015, 8.35);
  gravelCircle.receiveShadow = true;
  parasolGroup.add(gravelCircle);

  // Black base weight
  addBox(parasolGroup, 0.32, 0.28, 0.32, 2.05, 0.16, 8.20, matDarkMetal);
  // Folded parasol in black cover
  const parasolCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 2.15, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.85 })
  );
  parasolCover.position.set(2.05, 1.12, 8.50);
  parasolCover.rotation.x = 0.06;
  parasolCover.castShadow = true;
  parasolGroup.add(parasolCover);
  root.add(parasolGroup);

  // Low 2-course limestone retaining step behind protruding terrace corner
  addBox(root, 2.4, 0.45, 0.42, 6.1, 0.225, 8.35, matStone);

  // =========================================================================
  // 6. STONE GARDEN WALL (+Z = 9.35m), WHITE DOOR, VINES & STORAGE ALCOVE
  // =========================================================================
  const wallGroup = new THREE.Group();
  wallGroup.name = 'MurPierreEtPorte';
  root.add(wallGroup);

  const wallZ = 9.35;
  const wallH = 2.65;
  const doorX = -2.65;

  // Left segment of stone wall (from +X hedge to white door)
  addBox(wallGroup, 10.42, wallH, 0.46, 3.04, wallH / 2, wallZ, matStone);
  // Lintel above white door
  addBox(wallGroup, 1.35, 0.55, 0.46, doorX, wallH - 0.275, wallZ, matStone);
  // Right segment between white door and alcove
  addBox(wallGroup, 0.72, wallH, 0.46, -3.49, wallH / 2, wallZ, matStone);

  // Dressed limestone jambs around white door
  for (let b = 0; b < 6; b++) {
    addBox(wallGroup, 0.24, 0.33, 0.49, doorX + 0.59, 0.18 + b * 0.35, wallZ, matDressedStone);
    addBox(wallGroup, 0.24, 0.33, 0.49, doorX - 0.59, 0.18 + b * 0.35, wallZ, matDressedStone);
  }

  // White wooden garden door with diamond cutout & rusty latch plate
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xebe9e1, roughness: 0.78 });
  addBox(wallGroup, 0.96, 2.08, 0.08, doorX, 1.04, wallZ + 0.05, doorMat);
  // Diamond cutout (dark backing)
  const diamond = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.9 })
  );
  diamond.position.set(doorX, 1.66, wallZ - 0.005);
  diamond.rotation.z = Math.PI / 4;
  wallGroup.add(diamond);
  // Rusty metal latch plate
  const latch = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.13, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x6b3a24, roughness: 0.85, metalness: 0.4 })
  );
  latch.position.set(doorX, 1.40, wallZ - 0.005);
  wallGroup.add(latch);

  // Climbing bare vines along the stone wall
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x5c4b3a, roughness: 0.95 });
  for (let v = 0; v < 7; v++) {
    const vx = 1.6 - v * 0.42;
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 2.4, 6), vineMat);
    vine.position.set(vx, 1.2, wallZ - 0.28);
    vine.rotation.z = -(Math.sin(v * 2.1) * 0.25);
    vine.castShadow = true;
    wallGroup.add(vine);
  }

  // Open stone storage alcove / abri at X = -6.35..-3.85
  const alcoveGroup = new THREE.Group();
  alcoveGroup.name = 'AbriPierre';
  addBox(alcoveGroup, 2.6, wallH, 0.40, -5.10, wallH / 2, wallZ + 0.95, matStone); // back wall
  addBox(alcoveGroup, 0.40, wallH, 1.45, -3.85, wallH / 2, wallZ + 0.35, matStone); // inner wall
  addBox(alcoveGroup, 0.40, wallH, 1.45, -6.35, wallH / 2, wallZ + 0.35, matStone); // outer wall
  // Sloped terracotta roof over alcove
  const alcoveRoof = addBox(alcoveGroup, 2.95, 0.12, 1.75, -5.10, wallH + 0.18, wallZ + 0.40, matRoof);
  alcoveRoof.rotation.x = 0.16;
  // Stored folded chairs/gear inside alcove
  addBox(alcoveGroup, 0.65, 0.95, 0.18, -4.45, 0.48, wallZ + 0.45, new THREE.MeshStandardMaterial({ color: 0xb83838, roughness: 0.8 }));
  addBox(alcoveGroup, 0.65, 0.95, 0.18, -4.65, 0.48, wallZ + 0.50, new THREE.MeshStandardMaterial({ color: 0xeae8e0, roughness: 0.7 }));
  addBox(alcoveGroup, 0.75, 0.70, 0.50, -5.55, 0.35, wallZ + 0.45, new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.8 }));
  wallGroup.add(alcoveGroup);

  // =========================================================================
  // 7. POOL HOUSE / CABANON (-Z end, Z = -9.6)
  // =========================================================================
  const cabanonGroup = new THREE.Group();
  cabanonGroup.name = 'CabanonLocalTechnique';
  root.add(cabanonGroup);

  const cabX = 0.35;
  const cabZ = -9.6;
  const cabW = 3.8;
  const cabD = 2.6;
  const cabH = 2.35;

  // Main plastered body
  addBox(cabanonGroup, cabW, cabH, cabD, cabX, cabH / 2, cabZ, matPlaster);

  // Single-slope terracotta roof sloping slightly toward +X
  const cabRoof = addBox(cabanonGroup, cabW + 0.38, 0.14, cabD + 0.38, cabX, cabH + 0.14, cabZ, matRoof);
  cabRoof.rotation.z = -0.11;

  // Dark-framed 4x3 multi-pane window facing +Z
  const winX = cabX + 0.15;
  const winY = 1.38;
  const winZ = cabZ + cabD / 2 + 0.02;
  addBox(cabanonGroup, 0.96, 1.06, 0.06, winX, winY, winZ, matDarkMetal, false, false);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x26323a, roughness: 0.15, metalness: 0.6 });
  addBox(cabanonGroup, 0.88, 0.98, 0.07, winX, winY, winZ + 0.005, glassMat, false, false);
  // White muntins (grid)
  for (const mx of [-0.22, 0, 0.22]) {
    addBox(cabanonGroup, 0.022, 0.98, 0.08, winX + mx, winY, winZ + 0.01, doorMat, false, false);
  }
  for (const my of [-0.16, 0.16]) {
    addBox(cabanonGroup, 0.88, 0.022, 0.08, winX, winY + my, winZ + 0.01, doorMat, false, false);
  }

  // White wooden door on the -X gable side
  addBox(cabanonGroup, 0.08, 1.92, 0.82, cabX - cabW / 2 - 0.02, 0.96, cabZ + 0.2, doorMat);

  // =========================================================================
  // 8. HEDGES, FENCE, TREES & BACKGROUND HOUSES
  // =========================================================================
  const envGroup = new THREE.Group();
  envGroup.name = 'EnvironnementJardin';
  root.add(envGroup);

  const matHedge = new THREE.MeshStandardMaterial({ color: 0x3b5a30, roughness: 0.94 });
  const matConifer = new THREE.MeshStandardMaterial({ color: 0x2e5229, roughness: 0.92 });
  const matConiferLight = new THREE.MeshStandardMaterial({ color: 0x3c6633, roughness: 0.9 });
  const matTrunk = new THREE.MeshStandardMaterial({ color: 0x524031, roughness: 0.95 });

  // Continuous evergreen hedge along +X boundary (organic foliage clusters)
  for (let i = 0; i < 14; i++) {
    const hz = -9.5 + i * 1.45;
    const h = 2.15 + Math.sin(i * 1.7) * 0.22;
    const bush = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 1.55), matHedge);
    bush.position.set(8.35, h / 2, hz);
    bush.castShadow = true;
    bush.receiveShadow = true;
    envGroup.add(bush);
    // Soft organic crown domes along hedge top
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), i % 2 === 0 ? matHedge : matConiferLight);
    puff.position.set(8.2 - Math.sin(i) * 0.15, h - 0.15, hz);
    puff.scale.set(0.95, 0.7, 1.15);
    puff.castShadow = true;
    envGroup.add(puff);
  }

  // Tall cedar / conifer tree behind pergola (-X, +Z) with layered organic boughs
  function addConifer(x, z, scale = 1.0) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.30 * scale, 3.0 * scale, 8), matTrunk);
    trunk.position.y = 1.5 * scale;
    trunk.castShadow = true;
    g.add(trunk);
    for (let l = 0; l < 6; l++) {
      const y = (2.3 + l * 0.92) * scale;
      const rad = (2.3 - l * 0.30) * scale;
      const count = Math.max(3, 7 - l);
      for (let b = 0; b < count; b++) {
        const ang = (b / count) * Math.PI * 2 + l * 0.6;
        const bough = new THREE.Mesh(
          new THREE.DodecahedronGeometry(rad * 0.62, 1),
          (b + l) % 2 === 0 ? matConifer : matConiferLight
        );
        bough.position.set(Math.cos(ang) * rad * 0.36, y, Math.sin(ang) * rad * 0.36);
        bough.scale.set(1.18, 0.86, 1.18);
        bough.castShadow = true;
        g.add(bough);
      }
    }
    g.position.set(x, 0, z);
    envGroup.add(g);
  }
  addConifer(10.2, 5.8, 1.25);
  addConifer(10.0, -0.4, 0.82);

  // Small bare winter deciduous tree near +X / -Z
  const bareTree = new THREE.Group();
  const btTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.4, 7), matTrunk);
  btTrunk.position.y = 1.2;
  btTrunk.castShadow = true;
  bareTree.add(btTrunk);
  const branchAngles = [
    [0.5, 0.3, 1.8],
    [-0.45, 0.25, 1.7],
    [0.2, -0.55, 1.6],
    [-0.3, -0.4, 1.5],
  ];
  for (const [rx, rz, len] of branchAngles) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.055, len, 6), matTrunk);
    br.position.set(Math.sin(rz) * 0.4, 2.2 + len * 0.35, Math.sin(rx) * 0.4);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    bareTree.add(br);
  }
  bareTree.position.set(6.6, 0, -7.8);
  envGroup.add(bareTree);

  // Green wire fence along -X boundary (X = -7.35)
  const matGreenFence = new THREE.MeshStandardMaterial({ color: 0x2a5432, roughness: 0.6, metalness: 0.3 });
  for (let z = -9.5; z <= 9.0; z += 2.3) {
    addBox(envGroup, 0.05, 1.45, 0.05, -7.35, 0.725, z, matGreenFence);
  }
  // Horizontal rails + translucent mesh panel
  addBox(envGroup, 0.025, 0.03, 18.8, -7.35, 1.42, -0.25, matGreenFence, false, false);
  addBox(envGroup, 0.025, 0.03, 18.8, -7.35, 0.75, -0.25, matGreenFence, false, false);
  const wireMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18.8, 1.42),
    new THREE.MeshStandardMaterial({ color: 0x2a5432, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  wireMesh.rotation.y = Math.PI / 2;
  wireMesh.position.set(-7.35, 0.71, -0.25);
  envGroup.add(wireMesh);

  // Neighbor background houses (subtle architectural context)
  const matNeighborWall = new THREE.MeshStandardMaterial({ color: 0xe3dccb, roughness: 0.9 });
  // House behind stone wall (+Z)
  addBox(envGroup, 8.5, 5.8, 5.0, -2.5, 2.9, 13.5, matNeighborWall, false, true);
  const nRoof1 = addBox(envGroup, 9.0, 0.3, 5.6, -2.5, 6.0, 13.5, matRoof, false, false);
  nRoof1.rotation.x = 0.22;

  // House behind cabanon (-Z)
  addBox(envGroup, 9.0, 3.6, 5.5, -4.0, 1.8, -14.8, matNeighborWall, false, true);
  const nRoof2 = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.4, 4), matRoof);
  nRoof2.position.set(-4.0, 4.8, -14.8);
  nRoof2.rotation.y = Math.PI / 4;
  envGroup.add(nRoof2);

  // =========================================================================
  // 9. OPTIONAL OUTDOOR FURNITURE & LANDSCAPING (toggled via UI)
  // =========================================================================
  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = 'MobilierAmenagement';
  furnitureGroup.visible = false;
  root.add(furnitureGroup);

  const matTeak = new THREE.MeshStandardMaterial({ color: 0x9c7248, roughness: 0.72 });
  const matCushion = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.88 });
  const matPot = new THREE.MeshStandardMaterial({ color: 0xb06848, roughness: 0.85 });
  const matOlive = new THREE.MeshStandardMaterial({ color: 0x5c734b, roughness: 0.9 });

  // Outdoor lounge sofa under pergola
  // Main 3-seater along +X
  addBox(furnitureGroup, 0.85, 0.30, 2.30, 5.85, 0.20, 2.80, matTeak);
  addBox(furnitureGroup, 0.78, 0.16, 2.18, 5.82, 0.43, 2.80, matCushion);
  addBox(furnitureGroup, 0.16, 0.46, 2.18, 6.18, 0.65, 2.80, matCushion);
  // L-return along +Z
  addBox(furnitureGroup, 1.75, 0.30, 0.85, 4.55, 0.20, 3.55, matTeak);
  addBox(furnitureGroup, 1.65, 0.16, 0.76, 4.55, 0.43, 3.52, matCushion);
  addBox(furnitureGroup, 1.65, 0.46, 0.16, 4.55, 0.65, 3.88, matCushion);
  // Low coffee table
  addBox(furnitureGroup, 0.85, 0.05, 1.15, 4.60, 0.38, 2.25, matTeak);
  for (const [lx, lz] of [[-0.36, -0.50], [0.36, -0.50], [-0.36, 0.50], [0.36, 0.50]]) {
    addBox(furnitureGroup, 0.05, 0.33, 0.05, 4.60 + lx, 0.21, 2.25 + lz, matDarkMetal);
  }

  // 2 Sun loungers on the sunny terrace zone (Z = -1.6 to -0.3)
  function addLounger(x, z) {
    const lg = new THREE.Group();
    addBox(lg, 1.95, 0.10, 0.72, 0, 0.28, 0, matTeak);
    addBox(lg, 1.32, 0.08, 0.66, 0.28, 0.37, 0, matCushion);
    const back = addBox(lg, 0.62, 0.08, 0.66, -0.60, 0.54, 0, matCushion);
    back.rotation.z = -0.55;
    for (const [lx, lz] of [[-0.85, -0.30], [0.85, -0.30], [-0.85, 0.30], [0.85, 0.30]]) {
      addBox(lg, 0.05, 0.24, 0.05, lx, 0.14, lz, matDarkMetal);
    }
    lg.rotation.y = Math.PI;
    lg.position.set(x, 0.05, z);
    furnitureGroup.add(lg);
  }
  addLounger(4.6, -1.65);
  addLounger(4.6, -0.55);

  // Potted olive trees on terrace corners
  function addOlivePot(x, z) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.45, 16), matPot);
    pot.position.set(x, 0.275, z);
    pot.castShadow = true;
    furnitureGroup.add(pot);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.75, 8), matTrunk);
    tr.position.set(x, 0.85, z);
    tr.castShadow = true;
    furnitureGroup.add(tr);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), matOlive);
    crown.position.set(x, 1.38, z);
    crown.scale.set(1.1, 0.9, 1.1);
    crown.castShadow = true;
    furnitureGroup.add(crown);
  }
  addOlivePot(2.85, -2.25);
  addOlivePot(6.95, -2.25);
  addOlivePot(2.85, 5.25);

  // =========================================================================
  // 10. ARCHITECTURAL DIMENSION LABELS (Cotes 4m x 9m, Terrasse, Pergola)
  // =========================================================================
  const dimensionsGroup = new THREE.Group();
  dimensionsGroup.name = 'CotesMesures';
  dimensionsGroup.visible = false;
  root.add(dimensionsGroup);

  function addDimensionLine(p1, p2, text) {
    const pts = [new THREE.Vector3(...p1), new THREE.Vector3(...p2)];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xffffff }));
    dimensionsGroup.add(line);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 72;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 56, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 37);

    const spriteMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 0.35, (p1[2] + p2[2]) / 2);
    sprite.scale.set(1.8, 0.5, 1);
    dimensionsGroup.add(sprite);
  }

  addDimensionLine([-2.95, 0.15, -4.5], [-2.95, 0.15, 4.5], 'Piscine : 9,00 m');
  addDimensionLine([-2.0, 0.15, 5.0], [2.0, 0.15, 5.0], 'Largeur : 4,00 m');
  addDimensionLine([2.38, 0.15, -3.1], [7.4, 0.15, -3.1], 'Terrasse : 5,0 m');
  addDimensionLine([6.6, 2.75, 0.6], [6.6, 2.75, 5.0], 'Pergola : 4,4 × 3,5 m');

  // =========================================================================
  // ANIMATION & STATE CONTROLLERS
  // =========================================================================
  const baseWaterY = new Float32Array(waterGeo.attributes.position.count);
  for (let i = 0; i < baseWaterY.length; i++) {
    baseWaterY[i] = waterGeo.attributes.position.getY(i);
  }

  function setCoverOpen(openRatio) {
    const clamped = Math.max(0, Math.min(1, openRatio));
    const remaining = 1 - clamped;
    coverMesh.visible = remaining > 0.01;
    coverMesh.scale.z = Math.max(0.001, remaining);
    // Update texture repeat so slats stay proportional rather than squishing
    coverTex.repeat.set(1, Math.max(0.5, 22 * remaining));
    // Grow rolled-up drum diameter as slats roll onto it
    const drumScale = 1.0 + clamped * 1.05;
    rolledDrum.scale.set(drumScale, 1, drumScale);
    strapGroup.visible = remaining > 0.08;
  }

  function setGroundMode(mode) {
    if (mode === 'lawn') {
      mainGround.material = matGrass;
    } else {
      mainGround.material = matMainGround;
    }
  }

  function setNightIntensity(nightFactor) {
    // nightFactor in [0..1]
    poolLight1.intensity = nightFactor * 7.5;
    poolLight2.intensity = nightFactor * 7.5;
    pergolaGlow.intensity = nightFactor * 6.0;
    bulbMat.emissiveIntensity = nightFactor * 3.5;
  }

  function updateWater(timeSec) {
    const pos = waterGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const wave =
        Math.sin(x * 2.4 + timeSec * 1.8) * 0.012 +
        Math.cos(z * 1.7 - timeSec * 1.4) * 0.012;
      pos.setY(i, baseWaterY[i] + wave);
    }
    pos.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }

  // Initialize closed (matching photos)
  setCoverOpen(0);

  return {
    root,
    canisseGroup,
    furnitureGroup,
    dimensionsGroup,
    setCoverOpen,
    setGroundMode,
    setNightIntensity,
    updateWater,
  };
}
