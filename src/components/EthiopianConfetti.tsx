import { useEffect, useRef } from 'react';
import { soundEngine } from '../utils/sound';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  shape: 'ribbon' | 'circle' | 'diamond';
}

const ETHIOPIAN_PALETTE = [
  '#6E9480', // calm sage green
  '#6E9480',
  '#84A893',
  '#D4B37A', // soft ochre sand
  '#D4B37A',
  '#C49D62',
  '#B87A6F', // muted clay rose
  '#B87A6F',
  '#C98F84',
  '#6D87A3', // calm slate blue
];

const PARTICLE_COUNT = 110;

export function EthiopianConfetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    soundEngine.confettiFanfare();
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const makeParticle = (initial: boolean): Particle => {
      const shapes: Particle['shape'][] = ['ribbon', 'ribbon', 'ribbon', 'diamond', 'circle'];
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height * 1.15 - height * 0.25 : -18 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.9 + Math.random() * 2.8,
        size: 6 + Math.random() * 6,
        aspect: 0.45 + Math.random() * 0.4,
        color: ETHIOPIAN_PALETTE[Math.floor(Math.random() * ETHIOPIAN_PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.05 + Math.random() * 0.09,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.025,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      };
    };

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => makeParticle(true));
    let rafId = 0;

    const frame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.9;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        if (p.y > height + 24) {
          particles[i] = makeParticle(false);
          continue;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const tumble = Math.cos(p.tilt);
        ctx.scale(1, Math.max(0.18, Math.abs(tumble)));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.92;

        if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size / 2, -(p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const r = p.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.72, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
