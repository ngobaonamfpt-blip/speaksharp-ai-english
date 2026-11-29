import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from 'three-mesh-bvh';
import { patchMaterialForInk } from './animeInkPass';
import { createToonMaterialCache } from './perfOptimizer';

// Enable ultra-fast BVH raycasting for solid 3D shelf & wall collisions
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const smoothBoxCache = new Map<string, THREE.BufferGeometry>();
function smoothBox(w: number, h: number, d: number, r = 0.05): THREE.BufferGeometry {
  const cr = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
  const segs = 2;
  const key = `sm_${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${cr.toFixed(3)}`;
  let geo = smoothBoxCache.get(key);
  if (!geo) {
    geo = new RoundedBoxGeometry(w, h, d, segs, cr);
    geo.translate(0, h / 2, 0);
    geo.userData.__sharedCache = true;
    smoothBoxCache.set(key, geo);
  }
  return geo;
}

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Sleek illuminated lightbox header for each 3D wall cabinet */
function makeCabinetHeaderTex(title: string, subtitle: string, bg: string, accent: string): THREE.CanvasTexture {
  return makeTex(512, 96, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Warm bottom accent stripe
    ctx.fillStyle = accent;
    ctx.fillRect(0, h - 8, w, 8);
    // Crisp modern title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, w / 2, 68);
  });
}

/** Hanging supermarket aisle sign (double-sided clean typography) */
function makeAisleSignTex(aisleNum: string, label: string, bg: string, accent: string): THREE.CanvasTexture {
  return makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Left badge pill
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(18, 22, 118, h - 44, 14);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(aisleNum, 77, h / 2 + 1);

    // Right category label
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 154, h / 2 + 1);
  });
}

/** Upper wall store brand marquee banner */
function makeWallBannerTex(): THREE.CanvasTexture {
  return makeTex(1024, 160, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.5, '#0f766e');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 22);
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 50px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FRESH MART  ·  DAILY ORGANIC MARKET', w / 2, 64);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('DAIRY  •  FRESH BAKERY  •  ORGANIC PRODUCE  •  COLD DRINKS', w / 2, 118);
  });
}

/**
 * Builds REAL 3D wall-mounted refrigerated coolers & oak bakery/produce cabinets
 * (with actual 3D bottles, milk cartons, bread loaves, fruit & glass doors via InstancedMesh),
 * architectural upper-wall frieze & hanging aisle signs, and a rich warm-white LED
 * ceiling lighting system so the entire Fresh Mart looks bright, vibrant, and cohesive!
 */
function addStudioSupermarketUpgrades(
  root: THREE.Group,
  normBox: THREE.Box3,
  toonGradient: THREE.DataTexture,
  solidMeshes: THREE.Mesh[]
): void {
  const g = new THREE.Group();
  const toon = createToonMaterialCache(toonGradient);

  const darkSlateMat = toon(0x1e293b);
  const brushedSteelMat = toon(0x64748b);
  const shelfMetalMat = toon(0xe2e8f0);
  const warmOakMat = toon(0xb88450);
  const oakTrimMat = toon(0x8c5a2b);
  const friezeGreenMat = toon(0x0f5132);
  const goldRailMat = toon(0xf59e0b);
  const coolerBackMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });
  const bakeryBackMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const glowTubeMat = new THREE.MeshBasicMaterial({ color: 0xfffef5 });
  const glassDoorMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.18,
    roughness: 0.08,
    metalness: 0.15,
    depthWrite: false,
  });

  const registerSolid = (mesh: THREE.Mesh) => {
    const geo = mesh.geometry as THREE.BufferGeometry & {
      computeBoundsTree?: () => void;
      boundsTree?: unknown;
    };
    if (geo.computeBoundsTree && !geo.boundsTree) geo.computeBoundsTree();
    solidMeshes.push(mesh);
    return mesh;
  };

  // =========================================================================
  // 1. REAL 3D WALL-MOUNTED CABINETS ALONG THE BARE LEFT WALL (x = normBox.min.x)
  // =========================================================================
  // Collect instanced 3D product transforms for ultra-fast rendering (only 3 InstancedMeshes!)
  const bottleInstances: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; color: number }> = [];
  const cartonInstances: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; color: number }> = [];
  const produceInstances: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; color: number }> = [];

  const leftWallMinX = normBox.min.x + 0.08;
  const cabDepth = 0.72;
  const cabHeight = 2.38;
  const cabCenterX = leftWallMinX + cabDepth / 2;

  type CabinetKind = 'dairy' | 'bakery' | 'produce';
  const cabinetSpecs: Array<{
    z: number;
    len: number;
    kind: CabinetKind;
    title: string;
    subtitle: string;
    headerBg: string;
    accent: string;
  }> = [
    {
      z: -4.1,
      len: 3.45,
      kind: 'dairy',
      title: 'FRESH DAIRY & DRINKS',
      subtitle: 'CHILLED MILK · JUICE · TEA',
      headerBg: '#0c4a6e',
      accent: '#38bdf8',
    },
    {
      z: -0.25,
      len: 3.45,
      kind: 'bakery',
      title: 'ARTISAN BAKERY & DELI',
      subtitle: 'CROISSANTS · BREAD · BENTO',
      headerBg: '#78350f',
      accent: '#fbbf24',
    },
    {
      z: 3.6,
      len: 3.45,
      kind: 'produce',
      title: 'FRESH ORGANIC PRODUCE',
      subtitle: 'DAILY FARM FRUITS & GREENS',
      headerBg: '#14532d',
      accent: '#4ade80',
    },
  ];

  cabinetSpecs.forEach((spec) => {
    if (spec.z - spec.len / 2 < normBox.min.z + 0.35 || spec.z + spec.len / 2 > normBox.max.z - 0.35) {
      return;
    }
    const unit = new THREE.Group();
    const isBakery = spec.kind === 'bakery';
    const frameMat = isBakery ? warmOakMat : darkSlateMat;
    const innerBackMat = isBakery ? bakeryBackMat : coolerBackMat;
    const innerLen = spec.len - 0.16;

    // Solid outer collision shell (invisible proxy so player never walks into shelves)
    const collider = registerSolid(
      new THREE.Mesh(
        smoothBox(cabDepth, cabHeight, spec.len, 0.04),
        new THREE.MeshBasicMaterial({ visible: false })
      )
    );
    unit.add(collider);

    // Real 3D open-front cabinet architecture: Back panel, Base kickplate, Top canopy, Left/Right cheeks
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, cabHeight, spec.len), frameMat);
    backWall.position.set(-cabDepth / 2 + 0.06, cabHeight / 2, 0);
    unit.add(backWall);

    // Bright backlit interior liner
    const backLiner = new THREE.Mesh(new THREE.PlaneGeometry(innerLen, cabHeight - 0.52), innerBackMat);
    backLiner.position.set(-cabDepth / 2 + 0.13, 0.34 + (cabHeight - 0.52) / 2, 0);
    backLiner.rotation.y = Math.PI / 2;
    unit.add(backLiner);

    // Base plinth (bottom refrigerator compressor housing)
    const basePlinth = new THREE.Mesh(smoothBox(cabDepth, 0.34, spec.len, 0.03), frameMat);
    unit.add(basePlinth);

    // Top lightbox canopy
    const topCanopy = new THREE.Mesh(smoothBox(cabDepth + 0.06, 0.34, spec.len, 0.03), frameMat);
    topCanopy.position.set(0.03, cabHeight - 0.34, 0);
    unit.add(topCanopy);

    // Left & right side walls
    ([-spec.len / 2 + 0.045, spec.len / 2 - 0.045] as const).forEach((sz) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(cabDepth, cabHeight, 0.09), frameMat);
      side.position.set(0, cabHeight / 2, sz);
      unit.add(side);
    });

    // Illuminated header signboard on top canopy front
    const headerTex = makeCabinetHeaderTex(spec.title, spec.subtitle, spec.headerBg, spec.accent);
    const headerSign = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.len - 0.12, 0.28),
      new THREE.MeshBasicMaterial({ map: headerTex })
    );
    headerSign.position.set(cabDepth / 2 + 0.068, cabHeight - 0.17, 0);
    headerSign.rotation.y = Math.PI / 2;
    unit.add(headerSign);

    // Warm LED strip glowing under the top canopy
    const underLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, innerLen), glowTubeMat);
    underLed.position.set(cabDepth / 2 - 0.08, cabHeight - 0.355, 0);
    unit.add(underLed);

    // 4 real 3D shelves inside the cabinet + real 3D products sitting on each shelf!
    const shelfYs = [0.36, 0.80, 1.24, 1.66];
    const shelfDepth = cabDepth - 0.18;
    shelfYs.forEach((sy, sIdx) => {
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(shelfDepth, 0.035, innerLen),
        isBakery ? oakTrimMat : shelfMetalMat
      );
      shelf.position.set(0.02, sy, 0);
      unit.add(shelf);

      // Price tag rail along the front lip of each shelf
      const lip = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.045, innerLen),
        isBakery ? goldRailMat : brushedSteelMat
      );
      lip.position.set(cabDepth / 2 - 0.08, sy - 0.005, 0);
      unit.add(lip);

      // Populate REAL 3D products across this shelf!
      const cols = isBakery ? 8 : 11;
      const startZ = -innerLen / 2 + 0.18;
      const stepZ = (innerLen - 0.36) / Math.max(1, cols - 1);

      for (let c = 0; c < cols; c++) {
        const localZ = startZ + c * stepZ;
        const worldZ = spec.z + localZ;
        const itemY = sy + 0.02;

        if (spec.kind === 'dairy') {
          if (sIdx === 0 || sIdx === 3) {
            // 3D Milk & Yogurt cartons (2 rows deep!)
            const palette = [0xf8fafc, 0x38bdf8, 0xfef08a, 0xf9a8d4, 0x86efac];
            const col = palette[(c + sIdx * 2) % palette.length];
            cartonInstances.push({
              pos: new THREE.Vector3(cabCenterX + 0.14, itemY + 0.11, worldZ),
              scale: new THREE.Vector3(0.11, 0.22, 0.11),
              color: col,
            });
            cartonInstances.push({
              pos: new THREE.Vector3(cabCenterX - 0.05, itemY + 0.11, worldZ),
              scale: new THREE.Vector3(0.11, 0.22, 0.11),
              color: col,
            });
          } else {
            // 3D Tall chilled beverage bottles (orange juice, green tea, cola, berry)
            const palette = [0xf97316, 0x22c55e, 0xef4444, 0x3b82f6, 0xeab308, 0xa855f7];
            const col = palette[(c + sIdx) % palette.length];
            bottleInstances.push({
              pos: new THREE.Vector3(cabCenterX + 0.14, itemY + 0.13, worldZ),
              scale: new THREE.Vector3(0.085, 0.26, 0.085),
              color: col,
            });
            bottleInstances.push({
              pos: new THREE.Vector3(cabCenterX - 0.04, itemY + 0.13, worldZ),
              scale: new THREE.Vector3(0.085, 0.26, 0.085),
              color: col,
            });
          }
        } else if (spec.kind === 'bakery') {
          // 3D Golden bread loaves, pastries & bento boxes
          if (sIdx === 0) {
            const bentoPalette = [0xef4444, 0xf59e0b, 0x22c55e, 0xec4899];
            cartonInstances.push({
              pos: new THREE.Vector3(cabCenterX + 0.08, itemY + 0.06, worldZ),
              scale: new THREE.Vector3(0.24, 0.10, 0.22),
              color: bentoPalette[c % bentoPalette.length],
            });
          } else {
            const breadPalette = [0xd97706, 0xb45309, 0xf59e0b, 0xea580c, 0xfbbf24];
            produceInstances.push({
              pos: new THREE.Vector3(cabCenterX + 0.08, itemY + 0.08, worldZ),
              scale: new THREE.Vector3(0.20, 0.13, 0.26),
              color: breadPalette[(c + sIdx) % breadPalette.length],
            });
          }
        } else {
          // 3D Organic fruit & veggie mounds (apples, oranges, limes, grapes, tomatoes)
          const producePalette = [0xef4444, 0xf97316, 0x22c55e, 0xeab308, 0x84cc16, 0x9333ea];
          const col = producePalette[(sIdx * 2 + Math.floor(c / 2)) % producePalette.length];
          produceInstances.push({
            pos: new THREE.Vector3(cabCenterX + 0.15, itemY + 0.08, worldZ),
            scale: new THREE.Vector3(0.14, 0.14, 0.14),
            color: col,
          });
          produceInstances.push({
            pos: new THREE.Vector3(cabCenterX - 0.03, itemY + 0.08, worldZ),
            scale: new THREE.Vector3(0.14, 0.14, 0.14),
            color: col,
          });
        }
      }
    });

    // Sleek 3D translucent glass doors with aluminum frames & handles on Dairy cooler!
    if (spec.kind === 'dairy') {
      const doorHeight = cabHeight - 0.70;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(innerLen, doorHeight), glassDoorMat);
      glass.position.set(cabDepth / 2 + 0.005, 0.35 + doorHeight / 2, 0);
      glass.rotation.y = Math.PI / 2;
      unit.add(glass);

      // 3 vertical aluminum door mullions + chrome handles
      for (let d = 0; d <= 3; d++) {
        const dz = -innerLen / 2 + (d / 3) * innerLen;
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.035, doorHeight, 0.04), brushedSteelMat);
        mullion.position.set(cabDepth / 2 + 0.01, 0.35 + doorHeight / 2, dz);
        unit.add(mullion);
        if (d < 3) {
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.025), shelfMetalMat);
          handle.position.set(cabDepth / 2 + 0.045, 1.25, dz + 0.11);
          unit.add(handle);
        }
      }
    }

    unit.position.set(cabCenterX, 0, spec.z);
    g.add(unit);
  });

  // Build the 3 ultra-fast InstancedMeshes for all 3D wall cabinet products!
  const buildInstancedProducts = (
    geo: THREE.BufferGeometry,
    items: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; color: number }>
  ) => {
    if (items.length === 0) return;
    const mat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGradient });
    patchMaterialForInk(mat);
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, idx) => {
      dummy.position.copy(it.pos);
      dummy.scale.copy(it.scale);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
      im.setColorAt(idx, c.setHex(it.color));
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    g.add(im);
  };

  buildInstancedProducts(new THREE.CylinderGeometry(0.45, 0.5, 1, 8), bottleInstances);
  buildInstancedProducts(new THREE.BoxGeometry(1, 1, 1), cartonInstances);
  buildInstancedProducts(new THREE.IcosahedronGeometry(0.55, 1), produceInstances);

  // =========================================================================
  // 2. ARCHITECTURAL UPPER-WALL FRIEZE, BRAND BANNER & HANGING AISLE SIGNS
  // =========================================================================
  const ceilingY = Math.max(3.25, normBox.max.y - 0.18);
  const storeW = normBox.max.x - normBox.min.x;
  const storeD = normBox.max.z - normBox.min.z;
  const centerX = (normBox.min.x + normBox.max.x) / 2;
  const centerZ = (normBox.min.z + normBox.max.z) / 2;

  // Emerald architectural wall frieze band along the bare left wall (eliminates dull gray void!)
  const friezeY = Math.min(ceilingY - 0.32, 2.86);
  const leftFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, storeD - 0.5), friezeGreenMat);
  leftFrieze.position.set(normBox.min.x + 0.06, friezeY, centerZ);
  g.add(leftFrieze);

  const leftGoldRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, storeD - 0.5), goldRailMat);
  leftGoldRail.position.set(normBox.min.x + 0.07, friezeY - 0.28, centerZ);
  g.add(leftGoldRail);

  // Warm backlit "FRESH MART · DAILY ORGANIC MARKET" banner centered high on the bare left wall
  const bannerTex = makeWallBannerTex();
  const wallBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.88),
    new THREE.MeshBasicMaterial({ map: bannerTex })
  );
  wallBanner.position.set(normBox.min.x + 0.11, friezeY + 0.02, centerZ);
  wallBanner.rotation.y = Math.PI / 2;
  g.add(wallBanner);

  // Crisp Hanging Supermarket Aisle Signs suspended from the ceiling
  const aisleSignSpecs: Array<{ x: number; z: number; num: string; label: string; bg: string; accent: string }> = [
    { x: centerX - 1.8, z: -2.2, num: 'AISLE 1', label: 'GROCERY & SNACKS', bg: '#0f172a', accent: '#fbbf24' },
    { x: centerX + 1.8, z: -2.2, num: 'AISLE 2', label: 'DRINKS & HOME CARE', bg: '#0f172a', accent: '#38bdf8' },
    { x: centerX + 2.8, z: 3.4, num: 'EXPRESS', label: 'CHECKOUT LANES', bg: '#064e3b', accent: '#4ade80' },
  ];
  aisleSignSpecs.forEach((s) => {
    const signGroup = new THREE.Group();
    const tex = makeAisleSignTex(s.num, s.label, s.bg, s.accent);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.50, 0.05),
      [
        darkSlateMat,
        darkSlateMat,
        darkSlateMat,
        darkSlateMat,
        new THREE.MeshBasicMaterial({ map: tex }),
        new THREE.MeshBasicMaterial({ map: tex }),
      ]
    );
    const signY = ceilingY - 0.55;
    board.position.y = signY;
    ([-0.82, 0.82] as const).forEach((rx) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), brushedSteelMat);
      cable.position.set(rx, signY + 0.42, 0);
      signGroup.add(cable);
    });
    signGroup.add(board);
    signGroup.position.set(s.x, 0, s.z);
    g.add(signGroup);
  });

  // =========================================================================
  // 3. BRIGHT, WARM SUPERMARKET CEILING LED LIGHTING SYSTEM
  // =========================================================================
  // Soft warm-ceiling / cool-floor hemisphere bounce so shadows are clean & vibrant
  const hemi = new THREE.HemisphereLight(0xfff9ed, 0xdbeafe, 0.72);
  hemi.position.set(centerX, ceilingY + 1, centerZ);
  g.add(hemi);

  // 8 sleek suspended linear LED light panels (4 cols × 2 rows) with glowing diffusers & subtle light cones
  const xCols = [
    normBox.min.x + storeW * 0.2,
    normBox.min.x + storeW * 0.42,
    normBox.min.x + storeW * 0.64,
    normBox.min.x + storeW * 0.84,
  ];
  const zRows = [normBox.min.z + storeD * 0.28, normBox.min.z + storeD * 0.72];

  const glowConeMat = new THREE.MeshBasicMaterial({
    color: 0xfff8dc,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  xCols.forEach((lx) => {
    zRows.forEach((lz) => {
      const fixture = new THREE.Group();
      const housing = new THREE.Mesh(smoothBox(0.42, 0.07, 2.35, 0.02), brushedSteelMat);
      housing.position.y = ceilingY;
      const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 2.24), glowTubeMat);
      diffuser.rotation.x = Math.PI / 2;
      diffuser.position.y = ceilingY - 0.006;

      // Subtle warm volumetric glow skirt under each LED panel
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.35, 10, 1, true), glowConeMat);
      cone.position.y = ceilingY - 0.68;

      ([-0.85, 0.85] as const).forEach((rz) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6), brushedSteelMat);
        rod.position.set(0, ceilingY + 0.14, rz);
        fixture.add(rod);
      });
      fixture.add(housing, diffuser, cone);
      fixture.position.set(lx, 0, lz);
      g.add(fixture);
    });
  });

  // 6 warm-white PointLights with physically tuned intensity & gentle decay for lush supermarket lighting!
  const lampLightCoords: Array<[number, number]> = [
    [normBox.min.x + storeW * 0.22, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.52, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.82, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.22, normBox.min.z + storeD * 0.72],
    [normBox.min.x + storeW * 0.52, normBox.min.z + storeD * 0.72],
    [normBox.min.x + storeW * 0.82, normBox.min.z + storeD * 0.72],
  ];
  lampLightCoords.forEach(([lx, lz]) => {
    const pt = new THREE.PointLight(0xfff4df, 5.2, 16, 1.0);
    pt.position.set(lx, ceilingY - 0.28, lz);
    g.add(pt);
  });

  // Patch materials for AnimeInkPass parity
  g.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    if (Array.isArray(m)) m.forEach(patchMaterialForInk);
    else patchMaterialForInk(m);
  });

  root.add(g);
}

/**
 * Loads the real 3D Supermarket GLB model (`/models/supermarket.glb`) into
 * Map 4 ("Siêu thị Fresh Mart"), installs real 3D wall-mounted dairy/bakery/produce
 * display cabinets along the bare left wall, adds an architectural emerald wall frieze
 * with hanging aisle signs, and illuminates the store with a warm overhead LED system.
 */
export function buildStudioSupermarketScene(
  scene: THREE.Scene,
  toonGradient: THREE.DataTexture
): (elapsed: number) => void {
  const root = new THREE.Group();
  root.name = 'SupermarketGlbRoot';

  // Soft sunlit Studio-Ghibli sky dome surrounding the supermarket
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(90, 20, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x38bdf8) },
        midColor: { value: new THREE.Color(0xbae6fd) },
        horizonColor: { value: new THREE.Color(0xfef3c7) },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.25, h));
          col = mix(col, topColor, smoothstep(0.24, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  skyDome.name = 'SkyDome';
  root.add(skyDome);

  // Subtle safety ground plane beneath the GLB so player never floats over void while loading
  const safetyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshToonMaterial({ color: 0xf4f1e6 })
  );
  safetyFloor.rotation.x = -Math.PI / 2;
  safetyFloor.position.y = -0.02;
  safetyFloor.receiveShadow = true;
  root.add(safetyFloor);

  // Load `/models/supermarket.glb` asynchronously via GLTFLoader (+ Draco support)
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  loader.setDRACOLoader(draco);

  let disposed = false;
  loader.load(
    '/models/supermarket.glb',
    (gltf) => {
      if (disposed || !root.parent) {
        draco.dispose();
        return;
      }
      const model = gltf.scene;
      model.updateMatrixWorld(true);

      // Compute raw bounding box and normalize to realistic human-scale supermarket (~19.5m x 15.2m)
      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const rawCenter = rawBox.getCenter(new THREE.Vector3());
      const maxHoriz = Math.max(rawSize.x, rawSize.z, 0.001);
      const targetSpan = 19.5;
      const scale = targetSpan / maxHoriz;

      model.scale.setScalar(scale);
      model.position.set(
        -rawCenter.x * scale,
        -rawBox.min.y * scale,
        -rawCenter.z * scale
      );
      model.updateMatrixWorld(true);

      // Patch all materials for sRGB parity inside AnimeInkPass & lift PBR vibrancy
      const solidMeshes: THREE.Mesh[] = [];
      const tmpBox = new THREE.Box3();
      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (mat) {
          const list = Array.isArray(mat) ? mat : [mat];
          for (const m of list) {
            if (m instanceof THREE.MeshStandardMaterial) {
              // Keep surfaces bright & crisp under supermarket LED lights (never muddy gray!)
              m.roughness = Math.min(m.roughness, 0.72);
              m.metalness = Math.min(m.metalness, 0.25);
            }
            patchMaterialForInk(m);
          }
        }
        // Build BVH for any mesh spanning player body height (0.25m..1.85m) -> real shelf/wall collision!
        tmpBox.setFromObject(mesh);
        if (tmpBox.max.y > 0.25 && tmpBox.min.y < 1.85) {
          const geo = mesh.geometry as THREE.BufferGeometry & {
            computeBoundsTree?: () => void;
            boundsTree?: unknown;
          };
          if (geo.computeBoundsTree && !geo.boundsTree) {
            geo.computeBoundsTree();
          }
          solidMeshes.push(mesh);
        }
      });

      root.add(model);
      draco.dispose();

      const normBox = new THREE.Box3().setFromObject(model);
      const normSize = normBox.getSize(new THREE.Vector3());

      // Add real 3D wall cabinets, architectural frieze, hanging aisle signs & warm LED lighting!
      addStudioSupermarketUpgrades(root, normBox, toonGradient, solidMeshes);

      // Auto-fit walkable interior bounds right up to the real 3D walls (0.65m wall thickness margin)
      const wallMargin = 0.65;
      scene.userData.autoBounds = {
        minX: normBox.min.x + wallMargin,
        maxX: normBox.max.x - wallMargin,
        minZ: normBox.min.z + wallMargin,
        maxZ: normBox.max.z - wallMargin,
      };
      scene.userData.solidMeshes = solidMeshes;
      console.info(
        `[FreshMart GLB] Loaded! solidMeshes=${solidMeshes.length} raw=(${rawSize.x.toFixed(1)}, ${rawSize.y.toFixed(1)}, ${rawSize.z.toFixed(1)}) -> norm=(${normSize.x.toFixed(1)}, ${normSize.y.toFixed(1)}, ${normSize.z.toFixed(1)})`
      );
    },
    undefined,
    (err) => {
      console.error('[FreshMart GLB] Failed to load /models/supermarket.glb:', err);
      draco.dispose();
    }
  );

  scene.add(root);

  return (_elapsed: number) => {
    if (!root.parent) disposed = true;
  };
}
