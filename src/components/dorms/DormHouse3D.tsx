import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DormData } from './dormContext';
import { BED_STATUS_LABEL, BedStatus, DormBed, POSITION_LABEL } from '@/types/dorm';

/* =========================================================================
   Dormitory house in 3D.
   - Rooms sit around an open courtyard (like the floor plan), all the same size.
   - Every room has 6 bunk beds; each bunk has an upper and a lower bed.
   - A bed that is already allocated shows a sleeping person on it.
   ========================================================================= */

type DisplayStatus = BedStatus | 'occupied';

const STATUS_COLOR: Record<DisplayStatus, string> = {
  available: '#3fae6a',
  occupied: '#2563eb',
  reserved: '#f59e0b',
  maintenance: '#ef4444',
  out_of_service: '#9ca3af',
};

const S = 6.4; // size of every room (square)
const H = 1.7; // wall height
const T = 0.16; // wall thickness
const BL = 2.1; // bed length
const BW = 0.95; // bed width
const LOWER_Y = 0.75; // top of the lower mattress
const UPPER_Y = 1.75; // top of the upper mattress

const WALL = '#2b5d63';
const FLOOR = '#f3e6c8';
const WOOD = '#8a5a33';

type V3 = [number, number, number];
interface Box { p: V3; s: V3; c: string; ry?: number }
interface Ball { p: V3; r: V3; c: string }

interface BedModel {
  bed: DormBed;
  pos: V3; // bunk centre on the floor (world)
  yaw: number; // world yaw of the bed frame (head is at local -x)
  surfaceY: number;
  status: DisplayStatus;
  occupied: boolean;
  studentName?: string;
}
interface RoomVM { index: number; number: number; center: V3; theta: number; beds: BedModel[]; total: number; occupied: number }

/* ----------------------------- layout ----------------------------- */
function layoutFor(n: number) {
  const C = n <= 8 ? 3 : 4;
  const R = Math.max(3, Math.ceil((n + 6 - 2 * C) / 2));
  const order: [number, number][] = [];
  for (let c = 1; c <= C - 1; c++) order.push([c, R - 1]); // bottom row, left to right
  for (let r = R - 2; r >= 1; r--) order.push([C - 1, r]); // right column, bottom to top
  for (let c = C - 1; c >= 1; c--) order.push([c, 0]); // top row, right to left
  for (let r = 1; r <= R - 2; r++) order.push([0, r]); // left column, top to bottom
  return { C, R, order };
}
const thetaFor = (c: number, r: number, C: number, R: number) =>
  r === R - 1 ? 0 : r === 0 ? Math.PI : c === C - 1 ? Math.PI / 2 : -Math.PI / 2; // doors face the courtyard

/* bed slots inside a room (local coordinates, head of the bed is local -x) */
const SLOTS = [
  { x: -2.55, z: -0.05, yaw: -Math.PI / 2 }, // left wall
  { x: -0.57, z: -0.1, yaw: -Math.PI / 2 }, // centre, left of the partition
  { x: 0.57, z: -0.1, yaw: -Math.PI / 2 }, // centre, right of the partition
  { x: 2.55, z: -0.05, yaw: -Math.PI / 2 }, // right wall
  { x: -1.5, z: 2.45, yaw: 0 }, // bottom left
  { x: 1.5, z: 2.45, yaw: Math.PI }, // bottom right
];
const slotsFor = (count: number): number[] => {
  const c = Math.min(count, 6);
  if (c >= 6) return [0, 1, 2, 3, 4, 5];
  if (c === 5) return [0, 1, 2, 3, 4];
  if (c === 4) return [0, 3, 4, 5];
  if (c === 3) return [0, 3, 5];
  if (c === 2) return [4, 5];
  return [4];
};

interface Bunk { upper?: DormBed; lower?: DormBed; key: number }
function groupRooms(beds: DormBed[]) {
  const rooms = new Map<number, DormBed[]>();
  let unassigned = 0;
  beds.forEach((b) => {
    if (!b.room_number) { unassigned++; return; }
    rooms.set(b.room_number, [...(rooms.get(b.room_number) || []), b]);
  });
  const list = [...rooms.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([number, rb]) => {
      const sorted = [...rb].sort((a, b) => a.bed_number - b.bed_number);
      const map = new Map<string, Bunk>();
      sorted.forEach((bed, i) => {
        const key = bed.bunk_number != null ? `b${bed.bunk_number}` : bed.bed_position === 'single' ? `s${i}` : `i${Math.floor(i / 2)}`;
        const bunk = map.get(key) || { key: bed.bunk_number ?? i };
        if (bed.bed_position === 'upper') bunk.upper = bed;
        else bunk.lower = bed;
        map.set(key, bunk);
      });
      const bunks = [...map.values()].sort((a, b) => a.key - b.key);
      return { number, bunks, total: sorted.length };
    });
  return { list, unassigned };
}

const hashOf = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const SKIN = ['#f1c9a5', '#c68b59', '#8d5524', '#e0ac69'];
const SHIRT = ['#2563eb', '#e11d48', '#16a34a', '#f59e0b', '#7c3aed', '#0ea5e9'];
const BLANKET = ['#7fb7a9', '#e8b44f', '#9aa8e6', '#e69a92', '#b79be0', '#8fcf9b'];
const HAIR = ['#1a1410', '#2b1d12', '#3a2a1c'];

/* ----------------------------- scene builder ----------------------------- */
function buildScene(beds: DormBed[], data: DormData) {
  const { list, unassigned } = groupRooms(beds);
  const n = list.length;
  const { C, R, order } = layoutFor(Math.max(n, 1));
  const boxes: Box[] = [];
  const glass: Box[] = [];
  const balls: Ball[] = [];
  const bedModels: BedModel[] = [];
  const rooms: RoomVM[] = [];
  const W = C * S, D = R * S;

  const cellCenter = (c: number, r: number): [number, number] => [(c + 0.5) * S - W / 2, (r + 0.5) * S - D / 2];

  // frame helper: local (x,z) -> world, with yaw `th`
  const mk = (cx: number, cz: number, th: number) => {
    const cos = Math.cos(th), sin = Math.sin(th);
    return {
      pt: (x: number, z: number): [number, number] => [cx + x * cos + z * sin, cz - x * sin + z * cos],
      box: (x: number, y: number, z: number, w: number, h: number, d: number, c: string, ry = 0, into: Box[] = boxes) => {
        const [wx, wz] = [cx + x * cos + z * sin, cz - x * sin + z * cos];
        into.push({ p: [wx, y, wz], s: [w, h, d], c, ry: th + ry });
      },
    };
  };
  const seg = (f: ReturnType<typeof mk>, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c = WALL, into: Box[] = boxes) =>
    f.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, 0, into);

  // ground and courtyard
  boxes.push({ p: [0, -0.07, 0], s: [W + 18, 0.1, D + 18], c: '#b9dca8' });
  if (C > 2 && R > 2) boxes.push({ p: [0, -0.01, 0], s: [(C - 2) * S, 0.04, (R - 2) * S], c: '#f6f4ee' });

  const h = S / 2;

  // ----- rooms -----
  order.slice(0, n).forEach(([c, r], i) => {
    const [cx, cz] = cellCenter(c, r);
    const th = thetaFor(c, r, C, R);
    const f = mk(cx, cz, th);
    const model = list[i];

    f.box(0, -0.02, 0, S - 0.02, 0.04, S - 0.02, FLOOR);
    // walls: door on the top wall, two windows on the bottom wall
    seg(f, -h, 1.4, -h, -h + T, 0, H);
    seg(f, 2.7, h, -h, -h + T, 0, H);
    seg(f, -h, -2.8, h - T, h, 0, H);
    seg(f, -1.3, 1.3, h - T, h, 0, H);
    seg(f, 2.8, h, h - T, h, 0, H);
    for (const [a, b] of [[-2.8, -1.3], [1.3, 2.8]]) {
      seg(f, a, b, h - T, h, 0, 0.55);
      seg(f, a, b, h - T, h, 1.35, H);
      seg(f, a + 0.04, b - 0.04, h - T / 2 - 0.02, h - T / 2 + 0.02, 0.55, 1.35, '#9fd3ee', glass);
    }
    seg(f, -h, -h + T, -h, h, 0, H);
    seg(f, h - T, h, -h, h, 0, H);
    // partial partition wall (does not reach the door side) + small cap
    seg(f, -0.06, 0.06, -1.7, h - T, 0, H, '#3d7a80');
    seg(f, -0.3, 0.3, -1.76, -1.64, 0, H, '#3d7a80');
    // open door leaf
    seg(f, 2.64, 2.7, -h + T, -h + T + 1.25, 0, 1.55, '#a4723f');
    // night stands next to the wall beds
    for (const sx of [-1, 1]) for (const z of [-1.55, 1.45]) f.box(sx * 2.85, 0.22, z, 0.4, 0.44, 0.4, '#d9b98c');

    // beds
    const slots = slotsFor(model.bunks.length);
    const roomBeds: BedModel[] = [];
    model.bunks.slice(0, 6).forEach((bunk, bi) => {
      const slot = SLOTS[slots[bi]];
      const [bx, bz] = f.pt(slot.x, slot.z);
      const Y = th + slot.yaw;
      const cos = Math.cos(Y), sin = Math.sin(Y);
      const bb = (lx: number, ly: number, lz: number, w: number, hh: number, d: number, col: string, into: Box[] = boxes) =>
        into.push({ p: [bx + lx * cos + lz * sin, ly, bz - lx * sin + lz * cos], s: [w, hh, d], c: col, ry: Y });
      const bs = (lx: number, ly: number, lz: number, r: V3, col: string) =>
        balls.push({ p: [bx + lx * cos + lz * sin, ly, bz - lx * sin + lz * cos], r, c: col });

      // frame
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bb(sx * (BL / 2 - 0.05), 1.1, sz * (BW / 2 - 0.05), 0.1, 2.2, 0.1, WOOD);
      bb(0, 0.5, 0, BL, 0.1, BW, WOOD);
      bb(0, 1.5, 0, BL, 0.1, BW, WOOD);
      bb(-BL / 2 + 0.03, 0.78, 0, 0.06, 0.55, BW, WOOD);
      bb(-BL / 2 + 0.03, 1.78, 0, 0.06, 0.55, BW, WOOD);
      bb(0.15, 1.98, BW / 2 - 0.025, BL * 0.6, 0.16, 0.05, WOOD);
      bb(0.15, 1.98, -BW / 2 + 0.025, BL * 0.6, 0.16, 0.05, WOOD);
      // ladder at the foot
      for (const z of [-0.17, 0.17]) bb(BL / 2 + 0.05, 0.9, z, 0.05, 1.8, 0.05, '#b98b58');
      for (const y of [0.45, 0.9, 1.35, 1.8]) bb(BL / 2 + 0.05, y, 0, 0.05, 0.05, 0.4, '#b98b58');

      (['lower', 'upper'] as const).forEach((pos) => {
        const bed = bunk[pos];
        if (!bed) return;
        const ys = pos === 'upper' ? UPPER_Y : LOWER_Y;
        const assignment = data.assignmentByBed.get(bed.id);
        const student = assignment ? data.studentById.get(assignment.student_id) : undefined;
        const occupied = !!assignment;
        const status: DisplayStatus = occupied ? 'occupied' : bed.status || 'available';
        roomBeds.push({ bed, pos: [bx, 0, bz], yaw: Y, surfaceY: ys, status, occupied, studentName: student?.full_name });

        bb(-BL / 2 + 0.3, ys + 0.06, 0, 0.4, 0.1, BW * 0.62, '#fffdf6'); // pillow
        if (occupied) {
          const hs = hashOf(bed.id);
          const skin = SKIN[hs % 4], shirt = SHIRT[(hs >> 2) % 6], blanket = BLANKET[(hs >> 4) % 6], hair = HAIR[hs % 3];
          bs(-0.74, ys + 0.22, 0, [0.12, 0.12, 0.12], skin);
          bs(-0.76, ys + 0.255, 0, [0.125, 0.085, 0.125], hair);
          bb(-0.38, ys + 0.12, 0, 0.55, 0.2, 0.42, shirt); // torso
          for (const sz of [-1, 1]) bb(-0.36, ys + 0.1, sz * 0.27, 0.45, 0.1, 0.1, shirt); // arms
          for (const sz of [-1, 1]) bb(0.3, ys + 0.08, sz * 0.1, 0.8, 0.13, 0.15, '#334155'); // legs
          bb(0.22, ys + 0.1, 0, 1.1, 0.16, 0.8, blanket); // blanket
        }
      });
    });

    const occ = roomBeds.filter((b) => b.occupied).length;
    bedModels.push(...roomBeds);
    rooms.push({ index: i, number: model.number, center: [cx, 0, cz], theta: th, beds: roomBeds, total: roomBeds.length, occupied: occ });
  });

  // ----- toilet (top-left) and store with the big gate (bottom-left) -----
  const service = (c: number, r: number, kind: 'toilet' | 'store') => {
    const [cx, cz] = cellCenter(c, r);
    const f = mk(cx, cz, 0);
    f.box(0, -0.02, 0, S - 0.02, 0.04, S - 0.02, kind === 'toilet' ? '#d8e8f2' : '#e6dcc6');
    seg(f, -h, h, -h, -h + T, 0, H);
    if (kind === 'toilet') {
      seg(f, -h, h, h - T, h, 0, H);
      seg(f, -h, -h + T, -h, 1.2, 0, H); // west wall with a door gap near the south end
      seg(f, -h, -h + T, 2.5, h, 0, H);
      seg(f, h - T, h, -h, h, 0, H);
      for (const x of [-1.2, 0.2, 1.6]) { f.box(x, 0.25, -2.5, 0.5, 0.5, 0.7, '#ffffff'); f.box(x, 0.65, -2.85, 0.5, 0.8, 0.2, '#f1f5f9'); }
      f.box(1.9, 0.45, 2.3, 0.7, 0.9, 0.45, '#ffffff');
    } else {
      seg(f, h - T, h, -h, h, 0, H);
      seg(f, -h, h, h - T, h, 0, H);
      seg(f, -h, -h + T, -h, -2.85, 0, H); // west wall, north end
      seg(f, -h, -h + T, -0.25, h, 0, H); // west wall, south part (the gap between is the big gate)
      f.box(-h + 1.3, -0.005, -1.55, 2.4, 0.03, 2.6, '#cbc3b0'); // gate floor patch
      for (const z of [-2.9, -0.2]) f.box(-h + 0.1, 1.05, z, 0.3, 2.1, 0.3, '#6b4524'); // gate posts
      f.box(-h + 0.1, 2.05, -1.55, 0.3, 0.2, 3.0, '#6b4524'); // lintel
      for (const [x, z, k] of [[0.5, 2.2, 1], [1.6, 2.1, 0.8], [1.2, 1.1, 0.7], [-0.4, 2.3, 0.9]] as [number, number, number][]) f.box(x, 0.3 * k + 0.02, z, 0.8 * k, 0.6 * k, 0.8 * k, '#b7864f');
      f.box(2.4, 0.6, -1.4, 0.5, 1.2, 2.4, '#8c6a43');
    }
  };
  service(0, 0, 'toilet');
  service(0, R - 1, 'store');

  return { boxes, glass, balls, beds: bedModels, rooms, size: Math.max(W, D), unassigned };
}

/* ----------------------------- rendering ----------------------------- */
function Boxes({ specs, glass = false }: { specs: Box[]; glass?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    specs.forEach((b, i) => {
      d.position.set(...b.p);
      d.rotation.set(0, b.ry || 0, 0);
      d.scale.set(...b.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [specs]);
  if (specs.length === 0) return null;
  return (
    <instancedMesh key={specs.length} ref={ref} args={[undefined, undefined, specs.length]} castShadow={!glass} receiveShadow frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      {glass ? <meshStandardMaterial transparent opacity={0.4} depthWrite={false} roughness={0.2} /> : <meshStandardMaterial roughness={0.85} />}
    </instancedMesh>
  );
}

function Balls({ specs }: { specs: Ball[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    specs.forEach((b, i) => {
      d.position.set(...b.p);
      d.scale.set(...b.r);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [specs]);
  if (specs.length === 0) return null;
  return (
    <instancedMesh key={specs.length} ref={ref} args={[undefined, undefined, specs.length]} castShadow frustumCulled={false}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

function Mattress({ bm, selected, onSelect, onHover }: { bm: BedModel; selected: boolean; onSelect: () => void; onHover: (b: BedModel | null) => void }) {
  return (
    <group position={bm.pos} rotation={[0, bm.yaw, 0]}>
      <mesh
        position={[0, bm.surfaceY - 0.1, 0]}
        castShadow
        receiveShadow
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(bm); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = 'auto'; }}
      >
        <boxGeometry args={[BL - 0.1, 0.2, BW - 0.1]} />
        <meshStandardMaterial color={STATUS_COLOR[bm.status]} emissive="#ffffff" emissiveIntensity={selected ? 0.5 : 0} roughness={0.7} />
      </mesh>
    </group>
  );
}

function CameraRig({ target, camPos }: { target: THREE.Vector3; camPos: THREE.Vector3 }) {
  const controls = useThree((s) => s.controls) as unknown as {
    target: THREE.Vector3; update: () => void;
    addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void;
  } | null;
  const [active, setActive] = useState(true);
  useEffect(() => setActive(true), [target, camPos]);
  useEffect(() => {
    if (!controls) return;
    const stop = () => setActive(false);
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);
  useFrame(({ camera }) => {
    if (!active || !controls) return;
    camera.position.lerp(camPos, 0.12);
    controls.target.lerp(target, 0.12);
    controls.update();
    if (camera.position.distanceTo(camPos) < 0.05) setActive(false);
  });
  return null;
}

/* ----------------------------- page tab ----------------------------- */
export default function DormHouse3D({ data }: { data: DormData }) {
  const [dormId, setDormId] = useState('');
  const [roomIdx, setRoomIdx] = useState<number | null>(null);
  const [selectedBedId, setSelectedBedId] = useState('');
  const [hover, setHover] = useState<BedModel | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);

  useEffect(() => {
    if (!dormId && data.dorms[0]) setDormId(data.dorms[0].id);
  }, [data.dorms, dormId]);
  useEffect(() => { setRoomIdx(null); setSelectedBedId(''); }, [dormId]);

  const dormBeds = useMemo(() => data.beds.filter((b) => b.dormitory_id === dormId), [data.beds, dormId]);
  const scene = useMemo(() => buildScene(dormBeds, data), [dormBeds, data]);
  const { rooms, size } = scene;

  const { target, camPos } = useMemo(() => {
    if (roomIdx === null || !rooms[roomIdx]) {
      return { target: new THREE.Vector3(0, 0, 0), camPos: new THREE.Vector3(size * 0.5, size * 1.1, size * 0.98) };
    }
    const r = rooms[roomIdx];
    const dir = new THREE.Vector3(r.center[0], 0, r.center[2]);
    if (dir.length() < 0.5) dir.set(0, 0, 1);
    dir.normalize();
    return {
      target: new THREE.Vector3(r.center[0], 0.7, r.center[2]),
      camPos: new THREE.Vector3(r.center[0] + dir.x * 5.2 + 2.2, 9.5, r.center[2] + dir.z * 5.2 + 2.2),
    };
  }, [roomIdx, rooms, size]);

  const sel = scene.beds.find((b) => b.bed.id === selectedBedId);
  const bed = sel?.bed;
  const assignment = bed ? data.assignmentByBed.get(bed.id) : undefined;
  const student = assignment ? data.studentById.get(assignment.student_id) : undefined;
  const tip = hover || sel || null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Dormitory</Label>
          <Select value={dormId} onValueChange={setDormId}>
            <SelectTrigger><SelectValue placeholder="Select dormitory" /></SelectTrigger>
            <SelectContent>
              {data.dorms.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end gap-2">
          {roomIdx !== null && <Button variant="outline" onClick={() => setRoomIdx(null)}>← Whole building</Button>}
          <Button variant="outline" onClick={() => setAutoRotate((v) => !v)}>{autoRotate ? 'Stop rotation' : 'Auto rotate'}</Button>
        </div>
      </div>

      {rooms.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {rooms.map((r) => (
            <button
              key={r.index}
              type="button"
              onClick={() => setRoomIdx(r.index)}
              className={`flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm font-bold transition ${
                roomIdx === r.index ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
            >
              {r.number}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border py-3">
        {(Object.keys(STATUS_COLOR) as DisplayStatus[]).map((s) => (
          <span key={s} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[s] }} />
            {BED_STATUS_LABEL[s]}
          </span>
        ))}
        <span className="text-xs text-muted-foreground">Drag = rotate • Scroll/pinch = zoom • Right-click/2 fingers = pan • Tap a room number or a bed</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="relative h-[560px] overflow-hidden rounded-md border border-border bg-muted/30">
          {rooms.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">This dormitory has no beds with a room number yet.</p>
          ) : (
            <Canvas shadows camera={{ fov: 42, position: [size * 0.5, size * 1.1, size * 0.98], near: 0.5, far: size * 12 }} onPointerMissed={() => setSelectedBedId('')}>
              <color attach="background" args={['#eaf2ee']} />
              <ambientLight intensity={0.85} />
              <directionalLight
                position={[size * 0.5, size * 1.1, size * 0.4]}
                intensity={1.05}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-size}
                shadow-camera-right={size}
                shadow-camera-top={size}
                shadow-camera-bottom={-size}
                shadow-camera-near={1}
                shadow-camera-far={size * 4}
              />
              <Boxes specs={scene.boxes} />
              <Boxes specs={scene.glass} glass />
              <Balls specs={scene.balls} />

              {roomIdx !== null && rooms[roomIdx] && (
                <mesh position={[rooms[roomIdx].center[0], 0.03, rooms[roomIdx].center[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[S - 0.3, S - 0.3]} />
                  <meshBasicMaterial color="#1fa58f" transparent opacity={0.22} />
                </mesh>
              )}

              {scene.beds.map((b) => (
                <Mattress key={b.bed.id} bm={b} selected={b.bed.id === selectedBedId} onSelect={() => setSelectedBedId(b.bed.id)} onHover={setHover} />
              ))}

              {rooms.filter((r) => r.index !== roomIdx).map((r) => (
                <Html key={r.index} position={[r.center[0], H + 0.9, r.center[2]]} center distanceFactor={22} zIndexRange={[10, 0]}>
                  <button
                    type="button"
                    onClick={() => setRoomIdx(r.index)}
                    style={{
                      width: 34, height: 34, padding: 0, borderRadius: 17,
                      border: '2px solid #fff', background: 'rgba(15,23,42,.88)', color: '#fff',
                      fontWeight: 800, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap',
                    }}
                  >
                    {r.number}
                  </button>
                </Html>
              ))}

              {tip && (
                <Html position={[tip.pos[0], tip.surfaceY + 1.1, tip.pos[2]]} center distanceFactor={11} zIndexRange={[30, 0]}>
                  <div style={{ background: 'rgba(15,23,42,.94)', color: '#fff', padding: '5px 10px', borderRadius: 8, fontSize: 12, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
                    {tip.bed.bed_code || `Bed ${tip.bed.bed_number}`} · {POSITION_LABEL[tip.bed.bed_position || 'single']} · {tip.studentName || BED_STATUS_LABEL[tip.status]}
                  </div>
                </Html>
              )}

              <OrbitControls makeDefault enableDamping autoRotate={autoRotate} autoRotateSpeed={1.1} minDistance={3} maxDistance={size * 2.4} maxPolarAngle={Math.PI / 2.1} />
              <CameraRig target={target} camPos={camPos} />
            </Canvas>
          )}
        </div>

        <div className="card-elevated space-y-2 p-4 text-sm">
          {roomIdx !== null && rooms[roomIdx] && (
            <div className="rounded-md bg-primary/10 p-2.5">
              <p className="font-semibold text-primary">Room {rooms[roomIdx].number}</p>
              <p className="text-xs text-muted-foreground">{rooms[roomIdx].occupied} of {rooms[roomIdx].total} beds occupied</p>
            </div>
          )}
          <h3 className="font-semibold">Bed details</h3>
          {!bed || !sel ? (
            <p className="text-muted-foreground">Click a bed in the 3D view to see who sleeps there.</p>
          ) : (
            <>
              <p><span className="text-muted-foreground">Bed:</span> {bed.bed_code || `Bed ${bed.bed_number}`}</p>
              <p><span className="text-muted-foreground">Room:</span> {bed.room_number ?? '-'}</p>
              <p><span className="text-muted-foreground">Position:</span> {POSITION_LABEL[bed.bed_position || 'single']}</p>
              <p className="flex items-center gap-2"><span className="text-muted-foreground">Status:</span>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[sel.status] }} />{BED_STATUS_LABEL[sel.status]}</p>
              {student && (
                <div className="mt-2 rounded-md border border-border p-2">
                  <p className="font-medium">{student.full_name}</p>
                  <p className="text-xs text-muted-foreground">{student.roll_number} • {student.class}{student.stream ? ` ${student.stream}` : ''}</p>
                </div>
              )}
            </>
          )}
          {scene.unassigned > 0 && (
            <p className="border-t border-border pt-2 text-xs text-muted-foreground">{scene.unassigned} bed(s) in this dormitory have no room number, so they are not shown.</p>
          )}
        </div>
      </div>
    </div>
  );
}
