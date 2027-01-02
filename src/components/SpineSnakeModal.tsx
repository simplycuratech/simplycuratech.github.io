import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface SpineSnakeModalProps {
  open: boolean;
  onClose: () => void;
  onBrowseSeats: () => void;
}

type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
interface Cell {
  x: number;
  y: number;
}

interface BonusItem {
  x: number;
  y: number;
  kind: 'break' | 'flex';
  expiresAt: number;
}

const GRID = 17;
const HIGH_SCORE_KEY = 'sc-spine-snake-best-v1';

const POSTURE_TIPS = [
  'Place SimplyCura 3–5 cm ahead of your backrest.',
  'Keep both feet flat with knees near hip height.',
  'Stand up and walk for 2 minutes every 45 minutes.',
  'Bring your phone up to eye level to cut neck load.',
  'Slide hips back so the Bionic Shell cradles your lumbar curve.',
  'Start 20–30 min a day in week one and build up gradually.',
] as const;

const DIR_VEC: Record<Dir, Cell> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const OPPOSITE: Record<Dir, Dir> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

function loadBestScore(): number {
  try {
    const raw = Number(localStorage.getItem(HIGH_SCORE_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // Ignore storage restriction
  }
}

function getAlignmentMeta(score: number) {
  if (score < 30) return { label: 'Warming up', color: '#b91c1c', bg: 'rgba(220,38,38,0.1)' };
  if (score < 80) return { label: 'Aligning', color: '#a16207', bg: 'rgba(234,179,8,0.14)' };
  if (score < 160) return { label: 'Neutral S-curve', color: '#15803d', bg: 'rgba(22,163,74,0.12)' };
  return { label: 'Peak posture', color: '#15803d', bg: 'rgba(22,163,74,0.16)' };
}

function playSynthTone(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08
) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.02);
  } catch {
    // Audio unavailable
  }
}

function randomFreeCell(occupied: Cell[]): Cell {
  const taken = new Set(occupied.map((c) => `${c.x},${c.y}`));
  const free: Cell[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export function SpineSnakeModal({ open, onClose, onBrowseSeats }: SpineSnakeModalProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [seatsCollected, setSeatsCollected] = useState(0);
  const [bestScore, setBestScore] = useState(loadBestScore);
  const [muted, setMuted] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [boostLabel, setBoostLabel] = useState('');

  // Mutable high-frequency game state (zero React rerenders per animation frame)
  const gameRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'paused' | 'over',
    snake: [
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ] as Cell[],
    prevSnake: [
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ] as Cell[],
    dir: 'RIGHT' as Dir,
    queue: [] as Dir[],
    food: { x: 12, y: 8 } as Cell,
    bonus: null as BonusItem | null,
    score: 0,
    seats: 0,
    best: loadBestScore(),
    doubleLeft: 0,
    slowUntil: 0,
    accumulator: 0,
    lastTs: 0,
    muted: false,
    canvasCssSize: 360,
  });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    gameRef.current.muted = muted;
  }, [muted]);

  const resetGame = useCallback((startImmediately: boolean) => {
    const startSnake: Cell[] = [
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ];
    const g = gameRef.current;
    g.snake = startSnake.map((c) => ({ ...c }));
    g.prevSnake = startSnake.map((c) => ({ ...c }));
    g.dir = 'RIGHT';
    g.queue = [];
    g.food = { x: 12, y: 8 };
    g.bonus = null;
    g.score = 0;
    g.seats = 0;
    g.doubleLeft = 0;
    g.slowUntil = 0;
    g.accumulator = 0;
    g.lastTs = performance.now();
    g.status = startImmediately ? 'playing' : 'ready';

    setScore(0);
    setSeatsCollected(0);
    setBoostLabel('');
    setTipIndex(0);
    setStatus(g.status);
  }, []);

  const queueDirection = useCallback((nextDir: Dir) => {
    const g = gameRef.current;
    if (g.status === 'ready') {
      g.status = 'playing';
      g.lastTs = performance.now();
      setStatus('playing');
    }
    if (g.status !== 'playing') return;
    const reference = g.queue.length > 0 ? g.queue[g.queue.length - 1] : g.dir;
    if (nextDir === reference || OPPOSITE[reference] === nextDir) return;
    if (g.queue.length < 2) {
      g.queue.push(nextDir);
    }
  }, []);

  const togglePause = useCallback(() => {
    const g = gameRef.current;
    if (g.status === 'playing') {
      g.status = 'paused';
      setStatus('paused');
    } else if (g.status === 'paused') {
      g.status = 'playing';
      g.lastTs = performance.now();
      setStatus('playing');
    } else if (g.status === 'ready' || g.status === 'over') {
      resetGame(true);
    }
  }, [resetGame]);

  // Lock body scroll & wire keyboard + tab-visibility auto-pause while open
  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        queueDirection('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        queueDirection('DOWN');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        queueDirection('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        queueDirection('RIGHT');
      } else if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePause();
      } else if (e.key === 'Enter' && (gameRef.current.status === 'ready' || gameRef.current.status === 'over')) {
        e.preventDefault();
        resetGame(true);
      }
    };

    const onVisibility = () => {
      if (document.hidden && gameRef.current.status === 'playing') {
        gameRef.current.status = 'paused';
        setStatus('paused');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [open, onClose, queueDirection, resetGame, togglePause]);

  // Main fixed-timestep + 60/120fps interpolated canvas renderer
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const wrap = stageWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let resizeRaf = 0;

    const syncCanvasSize = () => {
      const style = getComputedStyle(wrap);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const innerW = Math.max(0, wrap.clientWidth - padX);
      const innerH = Math.max(0, wrap.clientHeight - padY);
      const side = Math.max(200, Math.floor(Math.min(innerW, innerH)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (gameRef.current.canvasCssSize === side && canvas.width === Math.round(side * dpr)) return;
      gameRef.current.canvasCssSize = side;
      canvas.style.width = `${side}px`;
      canvas.style.height = `${side}px`;
      const targetPx = Math.round(side * dpr);
      canvas.width = targetPx;
      canvas.height = targetPx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(syncCanvasSize);
    });
    ro.observe(wrap);

    const drawSeatIcon = (cx: number, cy: number, cell: number, now: number) => {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(now * 0.006) * 0.06;
      const r = cell * 0.44 * pulse;
      ctx.save();
      ctx.translate(cx, cy);

      // Soft warm glow under seat pickup
      const glow = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.45);
      glow.addColorStop(0, 'rgba(253, 185, 19, 0.45)');
      glow.addColorStop(1, 'rgba(253, 185, 19, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Iconic SimplyCura white Bionic Shell butterfly silhouette
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0e0b2b';
      ctx.lineWidth = Math.max(1.2, cell * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, r * 0.72);
      ctx.bezierCurveTo(-r * 0.95, r * 0.75, -r * 1.05, -r * 0.45, -r * 0.48, -r * 0.78);
      ctx.bezierCurveTo(-r * 0.22, -r * 0.88, -r * 0.1, -r * 0.3, 0, -r * 0.34);
      ctx.bezierCurveTo(r * 0.1, -r * 0.3, r * 0.22, -r * 0.88, r * 0.48, -r * 0.78);
      ctx.bezierCurveTo(r * 1.05, -r * 0.45, r * 0.95, r * 0.75, 0, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Teal Ultra Flex twin lumbar cushion petals
      ctx.fillStyle = '#314e60';
      ctx.beginPath();
      ctx.ellipse(-r * 0.4, -r * 0.12, r * 0.28, r * 0.4, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.4, -r * 0.12, r * 0.28, r * 0.4, 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Center golden lumbar dot
      ctx.fillStyle = '#fdb913';
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.16, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawBonusIcon = (bonus: BonusItem, cell: number, now: number) => {
      const cx = (bonus.x + 0.5) * cell;
      const cy = (bonus.y + 0.5) * cell;
      const remain = Math.max(0, (bonus.expiresAt - now) / 7000);
      const r = cell * 0.38;

      ctx.save();
      ctx.translate(cx, cy);
      // Countdown ring
      ctx.strokeStyle = bonus.kind === 'break' ? '#16a34a' : '#fdb913';
      ctx.lineWidth = Math.max(2, cell * 0.09);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remain);
      ctx.stroke();

      ctx.fillStyle = bonus.kind === 'break' ? '#0e0b2b' : '#2e2874';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bonus.kind === 'break' ? '#4ade80' : '#fdb913';
      ctx.font = `700 ${Math.max(9, Math.round(cell * 0.36))}px Outfit, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bonus.kind === 'break' ? 'MB' : '2x', 0, 0.5);
      ctx.restore();
    };

    const tickStep = (now: number) => {
      const g = gameRef.current;
      if (g.queue.length > 0) {
        g.dir = g.queue.shift()!;
      }

      // Expire bonus if timed out
      if (g.bonus && now >= g.bonus.expiresAt) {
        g.bonus = null;
      }

      g.prevSnake = g.snake.map((c) => ({ ...c }));
      const head = g.snake[0];
      const delta = DIR_VEC[g.dir];
      const nextHead: Cell = { x: head.x + delta.x, y: head.y + delta.y };

      // Wall collision check
      if (nextHead.x < 0 || nextHead.x >= GRID || nextHead.y < 0 || nextHead.y >= GRID) {
        g.status = 'over';
        setStatus('over');
        playSynthTone(audioCtxRef, g.muted, 175, 0.24, 'triangle', 0.1);
        return;
      }

      const eatingFood = nextHead.x === g.food.x && nextHead.y === g.food.y;
      const eatingBonus = g.bonus !== null && nextHead.x === g.bonus.x && nextHead.y === g.bonus.y;

      // Self collision check (ignore tail tip if moving without growing)
      const bodyToCheck = eatingFood ? g.snake : g.snake.slice(0, -1);
      if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
        g.status = 'over';
        setStatus('over');
        playSynthTone(audioCtxRef, g.muted, 175, 0.24, 'triangle', 0.1);
        return;
      }

      g.snake.unshift(nextHead);
      if (!eatingFood) {
        g.snake.pop();
      } else {
        const pts = g.doubleLeft > 0 ? 20 : 10;
        if (g.doubleLeft > 0) {
          g.doubleLeft -= 1;
          setBoostLabel(g.doubleLeft > 0 ? `30° Flex 2x (${g.doubleLeft} left)` : '');
        }
        g.score += pts;
        g.seats += 1;
        setScore(g.score);
        setSeatsCollected(g.seats);
        setTipIndex(g.seats % POSTURE_TIPS.length);

        if (g.score > g.best) {
          g.best = g.score;
          setBestScore(g.best);
          saveBestScore(g.best);
        }

        playSynthTone(audioCtxRef, g.muted, 587.3, 0.09, 'sine', 0.07);
        setTimeout(() => playSynthTone(audioCtxRef, g.muted, 880, 0.12, 'sine', 0.06), 55);

        const occupied = g.bonus ? [...g.snake, { x: g.bonus.x, y: g.bonus.y }] : g.snake;
        g.food = randomFreeCell(occupied);

        // Spawn a timed ergonomic bonus every 4 seats collected
        if (g.seats % 4 === 0 && !g.bonus) {
          const spot = randomFreeCell([...g.snake, g.food]);
          g.bonus = {
            x: spot.x,
            y: spot.y,
            kind: g.seats % 8 === 0 ? 'break' : 'flex',
            expiresAt: now + 7000,
          };
        }
      }

      if (eatingBonus && g.bonus) {
        const kind = g.bonus.kind;
        g.bonus = null;
        g.score += 25;
        setScore(g.score);
        if (g.score > g.best) {
          g.best = g.score;
          setBestScore(g.best);
          saveBestScore(g.best);
        }
        if (kind === 'flex') {
          g.doubleLeft = 2;
          setBoostLabel('30° Flex 2x (2 seats)');
        } else {
          g.slowUntil = now + 4500;
          setBoostLabel('Move Break · Calm pace');
        }
        playSynthTone(audioCtxRef, g.muted, 740, 0.14, 'sine', 0.08);
      }

      if (g.slowUntil > 0 && now > g.slowUntil) {
        g.slowUntil = 0;
        if (g.doubleLeft === 0) setBoostLabel('');
      }
    };

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const g = gameRef.current;

      // Progressive comfortable pace: 148ms -> 86ms (slower briefly during Move Break)
      const baseStepMs = Math.max(86, 148 - g.seats * 2.8);
      const stepMs = g.slowUntil > now ? baseStepMs * 1.32 : baseStepMs;

      if (g.status === 'playing') {
        const dt = Math.min(100, now - (g.lastTs || now));
        g.lastTs = now;
        g.accumulator += dt;
        while (g.accumulator >= stepMs && g.status === 'playing') {
          g.accumulator -= stepMs;
          tickStep(now);
        }
      } else {
        g.lastTs = now;
      }

      const side = g.canvasCssSize;
      const cell = side / GRID;
      const alpha =
        g.status === 'playing' && !reduceMotion
          ? Math.max(0, Math.min(1, g.accumulator / stepMs))
          : 1;

      // Clean architectural gallery board background
      ctx.fillStyle = '#f4f4f9';
      ctx.fillRect(0, 0, side, side);

      // Subtle checkerboard grid cells
      ctx.fillStyle = '#ececf6';
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          if ((x + y) % 2 === 1) {
            ctx.fillRect(x * cell, y * cell, cell, cell);
          }
        }
      }

      // Crisp border hairlines
      ctx.strokeStyle = 'rgba(14, 11, 43, 0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, side - 1, side - 1);

      // Draw SimplyCura posture seat pickup & optional bonus
      drawSeatIcon((g.food.x + 0.5) * cell, (g.food.y + 0.5) * cell, cell, now);
      if (g.bonus) {
        drawBonusIcon(g.bonus, cell, now);
      }

      // Interpolate every spine segment for liquid-smooth 60/120fps motion
      const points = g.snake.map((seg, idx) => {
        const prev = g.prevSnake[Math.min(idx, g.prevSnake.length - 1)] ?? seg;
        return {
          x: (prev.x + (seg.x - prev.x) * alpha + 0.5) * cell,
          y: (prev.y + (seg.y - prev.y) * alpha + 0.5) * cell,
        };
      });

      // Connecting luminous spinal nerve cord
      if (points.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#2e2874';
        ctx.lineWidth = cell * 0.52;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x, points[i].y);
        }
        ctx.stroke();

        // Inner golden spine highlight
        ctx.strokeStyle = 'rgba(253, 185, 19, 0.55)';
        ctx.lineWidth = Math.max(2, cell * 0.11);
        ctx.stroke();
        ctx.restore();
      }

      // Individual vertebra capsules from tail -> neck
      for (let i = points.length - 1; i >= 1; i--) {
        const pt = points[i];
        const prevPt = points[i - 1];
        const angle = Math.atan2(prevPt.y - pt.y, prevPt.x - pt.x);
        const taper = 1 - (i / Math.max(1, points.length)) * 0.3;
        const rx = cell * 0.36 * taper;
        const ry = cell * 0.28 * taper;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);

        ctx.fillStyle = i % 2 === 0 ? '#0e0b2b' : '#2e2874';
        ctx.beginPath();
        ctx.roundRect(-rx, -ry, rx * 2, ry * 2, ry * 0.85);
        ctx.fill();

        // Golden vertebral disc accent bar
        ctx.fillStyle = '#fdb913';
        ctx.beginPath();
        ctx.roundRect(-rx * 0.34, -ry * 0.62, rx * 0.68, ry * 1.24, 2);
        ctx.fill();
        ctx.restore();
      }

      // Sculpted SimplyCura Spine-Snake Head
      if (points.length > 0) {
        const hp = points[0];
        const v = DIR_VEC[g.dir];
        const headAngle = Math.atan2(v.y, v.x);
        const hr = cell * 0.44;

        ctx.save();
        ctx.translate(hp.x, hp.y);
        ctx.rotate(headAngle);

        // Animated little amber tongue flicker when moving
        if (g.status === 'playing' && !reduceMotion && Math.sin(now * 0.014) > 0.35) {
          ctx.strokeStyle = '#fdb913';
          ctx.lineWidth = Math.max(1.5, cell * 0.07);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(hr * 0.85, 0);
          ctx.lineTo(hr * 1.32, 0);
          ctx.lineTo(hr * 1.52, -hr * 0.18);
          ctx.moveTo(hr * 1.32, 0);
          ctx.lineTo(hr * 1.52, hr * 0.18);
          ctx.stroke();
        }

        // Head body with subtle 3D gradient
        const grad = ctx.createRadialGradient(-hr * 0.25, -hr * 0.25, hr * 0.1, 0, 0, hr * 1.15);
        grad.addColorStop(0, '#4d44b5');
        grad.addColorStop(0.6, '#2e2874');
        grad.addColorStop(1, '#0e0b2b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(-hr * 0.92, -hr * 0.84, hr * 1.92, hr * 1.68, hr * 0.68);
        ctx.fill();

        // Golden forehead crown stripe
        ctx.fillStyle = '#fdb913';
        ctx.beginPath();
        ctx.roundRect(-hr * 0.55, -hr * 0.2, hr * 0.58, hr * 0.4, 2);
        ctx.fill();

        // Expressive eyes
        const eyeX = hr * 0.28;
        const eyeY = hr * 0.36;
        const eyeR = Math.max(2.3, hr * 0.22);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX, -eyeY, eyeR, 0, Math.PI * 2);
        ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0e0b2b';
        ctx.beginPath();
        ctx.arc(eyeX + eyeR * 0.3, -eyeY, eyeR * 0.55, 0, Math.PI * 2);
        ctx.arc(eyeX + eyeR * 0.3, eyeY, eyeR * 0.55, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, [open, reduceMotion]);

  const alignment = getAlignmentMeta(score);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="spine-snake-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0e0b2b]/58 backdrop-blur-xs"
          />

          {/* Game Modal Shell — fits 100svh cleanly on phones, tablets, and desktops */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative flex max-h-[95svh] w-[min(560px,100%)] flex-col overflow-hidden rounded-[3px] border border-[#0e0b2b]/16 bg-white text-[#0e0b2b] shadow-[0_28px_72px_rgba(14,11,43,0.34)]"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-[#0e0b2b]/10 bg-[#0e0b2b] px-4 py-3 text-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-block shrink-0 rounded-[2px] bg-[#fdb913] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] whitespace-nowrap text-[#0e0b2b]">
                    <span className="sm:hidden">Arcade</span>
                    <span className="hidden sm:inline">SimplyCura Arcade</span>
                  </span>
                  <h2
                    id="spine-snake-title"
                    className="whitespace-nowrap text-[16px] font-semibold tracking-[-0.01em] sm:text-[18px]"
                  >
                    Spine Snake
                  </h2>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/18 bg-white/10 text-white transition hover:bg-white/20"
                >
                  {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label={status === 'playing' ? 'Pause game' : 'Resume game'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/18 bg-white/10 text-white transition hover:bg-white/20"
                >
                  {status === 'playing' ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close Spine Snake game"
                  className="inline-flex h-9 items-center gap-1 rounded-[2px] border border-white/20 bg-white/12 px-2.5 text-[13px] font-medium whitespace-nowrap text-white transition hover:bg-white hover:text-[#0e0b2b]"
                >
                  <X size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>
            </div>

            {/* Live HUD Strip */}
            <div className="grid grid-cols-3 divide-x divide-[#0e0b2b]/10 border-b border-[#0e0b2b]/10 bg-[#f4f4f9] text-center">
              <div className="px-2 py-2">
                <span className="block text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#4f4b74]">
                  Score
                </span>
                <b className="sc-num text-[20px] font-semibold leading-tight text-[#0e0b2b]">
                  {score}
                </b>
              </div>
              <div className="px-2 py-2">
                <span className="block text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#4f4b74]">
                  Seats
                </span>
                <b className="sc-num text-[20px] font-semibold leading-tight text-[#2e2874]">
                  {seatsCollected}
                </b>
              </div>
              <div className="px-2 py-2">
                <span className="flex items-center justify-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#4f4b74]">
                  <Trophy size={11} aria-hidden="true" className="text-[#a16207]" />
                  Best
                </span>
                <b className="sc-num text-[20px] font-semibold leading-tight text-[#0e0b2b]">
                  {bestScore}
                </b>
              </div>
            </div>

            {/* Alignment Status & Active Boost Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0e0b2b]/8 bg-white px-4 py-1.5 text-[12px]">
              <span
                className="inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-semibold"
                style={{ color: alignment.color, backgroundColor: alignment.bg }}
              >
                Posture: {alignment.label}
              </span>
              <span className="truncate font-medium text-[#4f4b74]">
                {boostLabel || POSTURE_TIPS[tipIndex]}
              </span>
            </div>

            {/* Responsive Square Canvas Stage */}
            <div
              ref={stageWrapRef}
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchMove={(e) => {
                if (!touchStartRef.current) return;
                const t = e.touches[0];
                if (!t) return;
                const dx = t.clientX - touchStartRef.current.x;
                const dy = t.clientY - touchStartRef.current.y;
                if (Math.hypot(dx, dy) < 18) return;
                if (Math.abs(dx) > Math.abs(dy)) {
                  queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
                } else {
                  queueDirection(dy > 0 ? 'DOWN' : 'UP');
                }
                touchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={() => {
                touchStartRef.current = null;
              }}
              className="relative flex min-h-[250px] flex-1 items-center justify-center bg-white p-2.5 sm:min-h-[340px] sm:p-4"
            >
              <canvas
                ref={canvasRef}
                aria-label="SimplyCura Spine Snake game board"
                className="block touch-none rounded-[3px] shadow-[0_12px_30px_rgba(14,11,43,0.1)]"
              />

              {/* Ready / Paused / Game Over Overlay */}
              {status !== 'playing' && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0e0b2b]/52 p-4 backdrop-blur-[2px]">
                  <div className="w-full max-w-[330px] rounded-[3px] border border-white/25 bg-white p-5 text-center shadow-[0_22px_54px_rgba(14,11,43,0.3)]">
                    {status === 'ready' && (
                      <>
                        <span className="inline-block rounded-[2px] bg-[#fdb913] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em] text-[#0e0b2b]">
                          Collect Bionic Shells
                        </span>
                        <h3 className="mt-2.5 text-[22px] font-semibold tracking-[-0.02em] text-[#0e0b2b]">
                          Align the spine.
                        </h3>
                        <p className="mt-1.5 text-[13.5px] leading-snug text-[#4f4b74]">
                          Guide the Spine Snake to collect SimplyCura seats (+10), Flex 2x boosts,
                          and Move Breaks (+25). Avoid walls and your own spine.
                        </p>
                        <button
                          type="button"
                          onClick={() => resetGame(true)}
                          className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[3px] bg-[#fdb913] px-6 text-[15px] font-semibold whitespace-nowrap text-[#0e0b2b] shadow-[0_10px_22px_rgba(118,82,0,0.22)] transition hover:bg-[#ffca45]"
                        >
                          <Play size={16} aria-hidden="true" />
                          <span>Start playing</span>
                        </button>
                      </>
                    )}

                    {status === 'paused' && (
                      <>
                        <h3 className="text-[22px] font-semibold text-[#0e0b2b]">Paused</h3>
                        <p className="mt-1 text-[13.5px] text-[#4f4b74]">
                          Take a quick posture check — drop your shoulders and sit back.
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={togglePause}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[3px] bg-[#0e0b2b] px-4 text-[14px] font-medium whitespace-nowrap text-white transition hover:bg-[#2e2874]"
                          >
                            <Play size={15} aria-hidden="true" />
                            <span>Resume</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => resetGame(true)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[3px] border border-[#0e0b2b]/18 bg-white px-4 text-[14px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b]"
                          >
                            <RotateCcw size={15} aria-hidden="true" />
                            <span>Restart</span>
                          </button>
                        </div>
                      </>
                    )}

                    {status === 'over' && (
                      <>
                        <span className="inline-block rounded-[2px] bg-[#0e0b2b] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#fdb913]">
                          Run complete
                        </span>
                        <h3 className="sc-num mt-2 text-[28px] font-semibold leading-none text-[#0e0b2b]">
                          {score} pts
                        </h3>
                        <p className="sc-num mt-1 text-[13px] font-medium text-[#4f4b74]">
                          {seatsCollected} {seatsCollected === 1 ? 'seat' : 'seats'} collected &middot; Best: {bestScore}
                        </p>
                        <p className="mt-2.5 rounded-[2px] bg-[#f4f4f9] px-3 py-2 text-[12.5px] leading-snug text-[#2e2874]">
                          Tip: {POSTURE_TIPS[tipIndex]}
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => resetGame(true)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[3px] bg-[#fdb913] px-4 text-[14px] font-semibold whitespace-nowrap text-[#0e0b2b] transition hover:bg-[#ffca45]"
                          >
                            <RotateCcw size={15} aria-hidden="true" />
                            <span>Play again</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onBrowseSeats();
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white px-3 text-[13.5px] font-medium whitespace-nowrap text-[#0e0b2b] transition hover:border-[#0e0b2b]"
                          >
                            Explore seats
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile/Tablet Touch D-Pad + Desktop Controls Hint */}
            <div className="border-t border-[#0e0b2b]/10 bg-[#f4f4f9] px-4 py-2.5">
              {/* Touch D-Pad for phones & tablets (< md) */}
              <div className="mx-auto grid w-[176px] grid-cols-3 gap-1.5 md:hidden">
                <div />
                <button
                  type="button"
                  aria-label="Move up"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    queueDirection('UP');
                  }}
                  className="inline-flex h-12 w-full items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white text-[#0e0b2b] shadow-[0_3px_8px_rgba(14,11,43,0.08)] active:bg-[#0e0b2b] active:text-white"
                >
                  <ArrowUp size={20} aria-hidden="true" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Move left"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    queueDirection('LEFT');
                  }}
                  className="inline-flex h-12 w-full items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white text-[#0e0b2b] shadow-[0_3px_8px_rgba(14,11,43,0.08)] active:bg-[#0e0b2b] active:text-white"
                >
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    queueDirection('DOWN');
                  }}
                  className="inline-flex h-12 w-full items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white text-[#0e0b2b] shadow-[0_3px_8px_rgba(14,11,43,0.08)] active:bg-[#0e0b2b] active:text-white"
                >
                  <ArrowDown size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Move right"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    queueDirection('RIGHT');
                  }}
                  className="inline-flex h-12 w-full items-center justify-center rounded-[3px] border border-[#0e0b2b]/18 bg-white text-[#0e0b2b] shadow-[0_3px_8px_rgba(14,11,43,0.08)] active:bg-[#0e0b2b] active:text-white"
                >
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-center text-[11.5px] font-medium text-[#4f4b74] md:mt-0">
                <span className="md:hidden">Swipe on board or tap arrows to steer</span>
                <span className="hidden md:inline">
                  Arrow keys or WASD to steer &middot; Space to pause &middot; Esc to close
                </span>
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
