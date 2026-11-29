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
  // 3. BALANCED, COZY SUPERMARKET CEILING LED LIGHTING (NO OVEREXPOSURE!)
  // =========================================================================
  // Subtle warm-ceiling / cool-floor hemisphere bounce without washing out white tiles
  const hemi = new THREE.HemisphereLight(0xfff6e5, 0xcbd5e1, 0.18);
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
    opacity: 0.022,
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
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.2, 10, 1, true), glowConeMat);
      cone.position.y = ceilingY - 0.62;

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

  // 6 gentle warm-white PointLights casting soft pools without blowing out floor/walls
  const lampLightCoords: Array<[number, number]> = [
    [normBox.min.x + storeW * 0.22, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.52, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.82, normBox.min.z + storeD * 0.28],
    [normBox.min.x + storeW * 0.22, normBox.min.z + storeD * 0.72],
    [normBox.min.x + storeW * 0.52, normBox.min.z + storeD * 0.72],
    [normBox.min.x + storeW * 0.82, normBox.min.z + storeD * 0.72],
  ];
  lampLightCoords.forEach(([lx, lz]) => {
    const pt = new THREE.PointLight(0xfff1d6, 1.45, 11, 1.5);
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
 * Adds a vibrant Studio-Ghibli outdoor neighborhood surrounding the supermarket:
 * lush meadow grass, paved sidewalk, asphalt parking lot & street with lane markings,
 * parked stylized 3D cars + a gently cruising road car, layered green trees, flower beds,
 * street lamps, outdoor Fresh Mart totem sign, and drifting fluffy clouds!
 */
function addOutdoorEnvironment(
  root: THREE.Group,
  normBox: THREE.Box3,
  toonGradient: THREE.DataTexture
): { movingCar: THREE.Group; clouds: THREE.Group; roadMinX: number; roadMaxX: number } {
  const out = new THREE.Group();
  out.name = 'SupermarketOutdoorEnv';
  const toon = createToonMaterialCache(toonGradient);

  const grassMat = toon(0x65a35a);
  const sidewalkMat = toon(0xd6d3c9);
  const asphaltMat = toon(0x475569);
  const lineWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const trunkMat = toon(0x7c5338);
  const leafDarkMat = toon(0x2f7d47);
  const leafMidMat = toon(0x49a05c);
  const leafLightMat = toon(0x7bc96f);
  const darkMetalMat = toon(0x334155);
  const glassMat = toon(0x1e293b);
  const wheelMat = toon(0x1e293b);
  const hubMat = toon(0xe2e8f0);
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });

  const cx = (normBox.min.x + normBox.max.x) / 2;
  const cz = (normBox.min.z + normBox.max.z) / 2;
  const w = normBox.max.x - normBox.min.x;
  const d = normBox.max.z - normBox.min.z;

  // 1. Expansive green grass ground plane surrounding the whole supermarket
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(cx, -0.06, cz);
  grass.receiveShadow = true;
  out.add(grass);

  // 2. Warm paved concrete sidewalk apron wrapping around the store exterior
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w + 5.0, 0.08, d + 5.0), sidewalkMat);
  apron.position.set(cx, -0.03, cz);
  apron.receiveShadow = true;
  out.add(apron);

  // 3. Asphalt parking lot + neighborhood street along the front (+Z) & side (+X)
  const frontRoadZ = normBox.max.z + 9.2;
  const frontLot = new THREE.Mesh(new THREE.PlaneGeometry(w + 34, 13.5), asphaltMat);
  frontLot.rotation.x = -Math.PI / 2;
  frontLot.position.set(cx, -0.015, normBox.max.z + 9.0);
  out.add(frontLot);

  const sideLot = new THREE.Mesh(new THREE.PlaneGeometry(11.5, d + 18), asphaltMat);
  sideLot.rotation.x = -Math.PI / 2;
  sideLot.position.set(normBox.max.x + 8.0, -0.015, cz + 2.5);
  out.add(sideLot);

  // Crisp white parking bay stripes in front of the store
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 3.6), lineWhiteMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(cx + i * 3.1, -0.005, normBox.max.z + 4.4);
    out.add(stripe);
  }
  // Dashed road centerline along outer street
  for (let x = cx - 22; x <= cx + 22; x += 3.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.16), lineWhiteMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, -0.005, frontRoadZ + 2.6);
    out.add(dash);
  }

  // 4. Stylized 3D Anime Car builder
  const buildCar = (bodyHex: number): THREE.Group => {
    const car = new THREE.Group();
    const bodyMat = toon(bodyHex);
    const chassis = new THREE.Mesh(smoothBox(1.82, 0.62, 3.65, 0.16), bodyMat);
    chassis.position.y = 0.28;
    const cabin = new THREE.Mesh(smoothBox(1.56, 0.58, 1.95, 0.18), bodyMat);
    cabin.position.set(0, 0.82, -0.15);
    const windshield = new THREE.Mesh(smoothBox(1.48, 0.42, 2.02, 0.08), glassMat);
    windshield.position.set(0, 0.88, -0.15);
    const sideGlass = new THREE.Mesh(smoothBox(1.60, 0.38, 1.55, 0.06), glassMat);
    sideGlass.position.set(0, 0.88, -0.15);
    car.add(chassis, cabin, windshield, sideGlass);

    // 4 wheels with silver hubcaps
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.26, 10);
    hubGeo.rotateZ(Math.PI / 2);
    ([
      [-0.86, 1.1],
      [0.86, 1.1],
      [-0.86, -1.1],
      [0.86, -1.1],
    ] as const).forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(wx, 0.32, wz);
      const hub = new THREE.Mesh(hubGeo, hubMat);
      hub.position.set(wx, 0.32, wz);
      car.add(wheel, hub);
    });

    // Headlights & taillights
    ([-0.58, 0.58] as const).forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), headlightMat);
      hl.position.set(lx, 0.58, 1.83);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.06), taillightMat);
      tl.position.set(lx, 0.60, -1.83);
      car.add(hl, tl);
    });
    return car;
  };

  // Parked cars in front & side parking lots
  const parkedCars: Array<{ x: number; z: number; rotY: number; color: number }> = [
    { x: cx - 7.75, z: normBox.max.z + 4.6, rotY: Math.PI, color: 0x38bdf8 }, // Sky blue hatchback
    { x: cx - 1.55, z: normBox.max.z + 4.6, rotY: Math.PI + 0.04, color: 0xfb7185 }, // Coral compact
    { x: cx + 4.65, z: normBox.max.z + 4.6, rotY: Math.PI - 0.03, color: 0xfacc15 }, // Sunny yellow kei-car
    { x: cx + 7.75, z: normBox.max.z + 4.6, rotY: 0, color: 0x34d399 }, // Mint sedan
    { x: normBox.max.x + 6.4, z: cz - 3.6, rotY: -Math.PI / 2, color: 0xf8fafc }, // Pearl white SUV
    { x: normBox.max.x + 6.4, z: cz + 1.8, rotY: -Math.PI / 2 + 0.05, color: 0xa78bfa }, // Lavender mini
  ];
  parkedCars.forEach((c) => {
    const car = buildCar(c.color);
    car.position.set(c.x, 0, c.z);
    car.rotation.y = c.rotY;
    out.add(car);
  });

  // Gently cruising neighborhood car along the outer street!
  const movingCar = buildCar(0xf97316);
  movingCar.position.set(cx - 18, 0, frontRoadZ + 1.0);
  movingCar.rotation.y = Math.PI / 2;
  out.add(movingCar);

  // 5. Lush Stylized Anime/Ghibli Trees surrounding all 4 sides of the supermarket
  const buildTree = (scale: number, seed: number): THREE.Group => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7), trunkMat);
    trunk.position.y = 1.1;
    tree.add(trunk);

    const puffGeo = new THREE.IcosahedronGeometry(1.0, 1);
    const puffs: Array<[number, number, number, number, THREE.Material]> = [
      [0, 2.75, 0, 1.35, leafMidMat],
      [-0.75, 2.35, 0.45, 0.95, leafDarkMat],
      [0.75, 2.40, -0.35, 0.98, leafLightMat],
      [0.15, 3.55, 0.15, 0.90, leafLightMat],
      [-0.35, 2.45, -0.65, 0.85, leafDarkMat],
    ];
    puffs.forEach(([px, py, pz, ps, mat]) => {
      const m = new THREE.Mesh(puffGeo, mat);
      m.position.set(px, py, pz);
      m.scale.setScalar(ps);
      tree.add(m);
    });
    tree.scale.setScalar(scale);
    tree.rotation.y = seed * 1.7;
    return tree;
  };

  const treePositions: Array<[number, number, number]> = [
    // Left side lawn (-X)
    [normBox.min.x - 4.2, normBox.min.z - 2.0, 1.15],
    [normBox.min.x - 5.0, cz - 3.5, 1.3],
    [normBox.min.x - 4.4, cz + 2.2, 1.05],
    [normBox.min.x - 4.8, normBox.max.z + 2.2, 1.2],
    // Back side lawn (-Z)
    [normBox.min.x + 1.5, normBox.min.z - 4.5, 1.25],
    [cx - 3.5, normBox.min.z - 5.2, 1.35],
    [cx + 3.2, normBox.min.z - 4.6, 1.15],
    [normBox.max.x - 1.2, normBox.min.z - 4.8, 1.25],
    // Right outer boulevard (+X)
    [normBox.max.x + 15.2, normBox.min.z - 1.0, 1.2],
    [normBox.max.x + 15.6, cz - 1.5, 1.35],
    [normBox.max.x + 15.2, cz + 5.2, 1.15],
    // Across the front street (+Z)
    [cx - 12.5, frontRoadZ + 8.0, 1.25],
    [cx - 5.5, frontRoadZ + 8.4, 1.1],
    [cx + 1.5, frontRoadZ + 8.2, 1.3],
    [cx + 8.5, frontRoadZ + 8.5, 1.2],
    [cx + 15.0, frontRoadZ + 7.8, 1.15],
  ];
  treePositions.forEach(([tx, tz, ts], i) => {
    const t = buildTree(ts, i + 1);
    t.position.set(tx, 0, tz);
    out.add(t);
  });

  // 6. Outdoor Street Lamps along the front sidewalk
  const lampXs = [normBox.min.x - 1.8, cx - 5.5, cx + 5.5, normBox.max.x + 2.0];
  lampXs.forEach((lx) => {
    const pole = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.4, 8), darkMetalMat);
    post.position.y = 2.2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.85), darkMetalMat);
    arm.position.set(0, 4.35, 0.36);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lampGlowMat);
    globe.position.set(0, 4.22, 0.72);
    pole.add(post, arm, globe);
    pole.position.set(lx, 0, normBox.max.z + 2.1);
    out.add(pole);
  });

  // 7. Roadside Fresh Mart Pylon Sign
  const pylon = new THREE.Group();
  const pylonPost = new THREE.Mesh(smoothBox(0.32, 4.6, 0.32, 0.05), darkMetalMat);
  const pylonTex = makeCabinetHeaderTex('FRESH MART', 'OPEN 24/7 · PARKING', '#065f46', '#fbbf24');
  const pylonBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.15, 0.28),
    [
      darkMetalMat,
      darkMetalMat,
      darkMetalMat,
      darkMetalMat,
      new THREE.MeshBasicMaterial({ map: pylonTex }),
      new THREE.MeshBasicMaterial({ map: pylonTex }),
    ]
  );
  pylonBox.position.y = 4.25;
  pylon.add(pylonPost, pylonBox);
  pylon.position.set(normBox.min.x - 2.6, 0, normBox.max.z + 6.5);
  out.add(pylon);

  // 8. Soft fluffy clouds drifting in the sky
  const clouds = new THREE.Group();
  const cloudGeo = new THREE.IcosahedronGeometry(1.0, 1);
  const cloudCoords: Array<[number, number, number, number]> = [
    [-26, 22, -28, 3.2],
    [18, 25, -32, 3.8],
    [32, 20, 18, 3.0],
    [-28, 24, 24, 3.5],
    [4, 27, 30, 3.2],
  ];
  cloudCoords.forEach(([clx, cly, clz, cls]) => {
    const cGrp = new THREE.Group();
    [
      [0, 0, 0, 1.0],
      [1.1, -0.2, 0.2, 0.78],
      [-1.05, -0.15, -0.15, 0.82],
      [0.35, 0.45, -0.1, 0.72],
    ].forEach(([px, py, pz, ps]) => {
      const puff = new THREE.Mesh(cloudGeo, cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(ps * 1.2, ps * 0.75, ps);
      cGrp.add(puff);
    });
    cGrp.position.set(clx, cly, clz);
    cGrp.scale.setScalar(cls);
    clouds.add(cGrp);
  });
  out.add(clouds);

  // Patch materials for AnimeInkPass parity
  out.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    if (Array.isArray(m)) m.forEach(patchMaterialForInk);
    else patchMaterialForInk(m);
  });

  root.add(out);
  return { movingCar, clouds, roadMinX: cx - 24, roadMaxX: cx + 24 };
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
  let outdoorAnim: { movingCar: THREE.Group; clouds: THREE.Group; roadMinX: number; roadMaxX: number } | null = null;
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

      // Patch all materials for sRGB parity inside AnimeInkPass & keep natural matte finish (no glare!)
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
              // Prevent floor tiles & white walls from blowing out under overhead lights
              m.roughness = Math.max(m.roughness, 0.68);
              m.metalness = Math.min(m.metalness, 0.18);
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

      // Add real 3D wall cabinets, architectural frieze, hanging aisle signs & balanced warm LED lighting!
      addStudioSupermarketUpgrades(root, normBox, toonGradient, solidMeshes);
      // Add lush outdoor neighborhood (parked cars, cruising street car, green trees, street lamps & clouds!)
      outdoorAnim = addOutdoorEnvironment(root, normBox, toonGradient);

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

  return (elapsed: number) => {
    if (!root.parent) {
      disposed = true;
      return;
    }
    if (outdoorAnim) {
      const span = outdoorAnim.roadMaxX - outdoorAnim.roadMinX;
      outdoorAnim.movingCar.position.x = outdoorAnim.roadMinX + ((elapsed * 4.2) % span);
      outdoorAnim.clouds.rotation.y = elapsed * 0.008;
    }
  };
}
