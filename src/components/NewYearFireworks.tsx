"use client";

import { useEffect, useRef } from "react";

type Rocket = {
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
};

type Spark = {
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  vx: number;
  vy: number;
  age: number;
  lifespan: number;
  color: string;
};

const COLORS = ["#ffd27c", "#fff1c9", "#8fc4ff", "#e1a0ff", "#ff6479"];

/** Animated, decorative fireworks: rockets shoot upward and burst over Nashville. */
export default function NewYearFireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    // No animated fireworks when reduced motion is requested.
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (prefersReducedMotion.matches) return;

    let width = 0;
    let height = 0;
    let frameId = 0;
    let previousTime = 0;
    let nextLaunch = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let launchCounter = 0;

    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, bounds.width);
      const nextHeight = Math.max(1, bounds.height);
      if (nextWidth === width && nextHeight === height) return;

      width = nextWidth;
      height = nextHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      rockets = [];
      sparks = [];
    };

    const burst = (x: number, y: number, color: string, initiallyAged = false) => {
      const count = width < 600 ? 44 : 106;
      const sizeScale = Math.min(1.2, Math.max(0.65, width / 1080));
      for (let index = 0; index < count; index++) {
        const angle = (index / count) * Math.PI * 2 + random(-0.09, 0.09);
        const speed = random(2.2, 4.8) * sizeScale;
        const age = initiallyAged ? random(2, 17) : 0;
        const lifespan = random(78, 107);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        sparks.push({
          x: x + vx * age * 0.7,
          y: y + vy * age * 0.7,
          lastX: x + vx * age * 0.5,
          lastY: y + vy * age * 0.5,
          vx,
          vy,
          age,
          lifespan,
          color: index % 8 === 0 ? "#ffffff" : color,
        });
      }
    };

    const launch = () => {

      const slots = [
        0.09,
        0.50,
        0.83,
        0.92,
        0.21,
        0.50,
        0.79,
        0.89,
        0.13,
        0.50,
      ];
      const slot = slots[launchCounter % slots.length];
      const targetX = width * Math.min(0.94, Math.max(0.06, slot + random(-0.05, 0.05)));
      const targetY = height * random(0.08, 0.29);
      const startX = width * Math.min(0.93, Math.max(0.07, slot + random(-0.06, 0.06)));
      const startY = height * 0.90;
      const speed = random(7.8, 10.0) * Math.max(0.65, Math.min(1.25, width / 1080));
      const duration = (startY - targetY) / speed;
      const color = COLORS[launchCounter % COLORS.length];
      launchCounter += 1;
      rockets.push({
        x: startX,
        y: startY,
        lastX: startX,
        lastY: startY,
        vx: (targetX - startX) / duration,
        vy: -speed,
        targetY,
        color,
      });
    };

    const animate = (timestamp: number) => {
      const frameStep = previousTime ? Math.min(2.2, (timestamp - previousTime) / 16.667) : 1;
      previousTime = timestamp;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      if (timestamp >= nextLaunch) {
        launch();
        nextLaunch = timestamp + random(width < 600 ? 700 : 500, width < 600 ? 1100 : 820);
      }

      rockets = rockets.filter((rocket) => {
        rocket.lastX = rocket.x;
        rocket.lastY = rocket.y;
        rocket.x += rocket.vx * frameStep;
        rocket.y += rocket.vy * frameStep;

        context.save();
        context.strokeStyle = rocket.color;
        context.lineWidth = width < 600 ? 1.8 : 2.8;
        context.shadowColor = rocket.color;
        context.shadowBlur = 14;
        context.globalAlpha = 0.96;
        context.beginPath();
        context.moveTo(rocket.lastX - rocket.vx * 8, rocket.lastY - rocket.vy * 8);
        context.lineTo(rocket.x, rocket.y);
        context.stroke();
        context.restore();

        if (rocket.y <= rocket.targetY) {
          burst(rocket.x, rocket.y, rocket.color);
          return false;
        }
        return true;
      });

      sparks = sparks.filter((spark) => {
        spark.age += frameStep;
        if (spark.age >= spark.lifespan) return false;

        spark.lastX = spark.x;
        spark.lastY = spark.y;
        spark.x += spark.vx * frameStep;
        spark.y += spark.vy * frameStep;
        spark.vx *= Math.pow(0.987, frameStep);
        spark.vy = spark.vy * Math.pow(0.988, frameStep) + 0.028 * frameStep;

        const remaining = 1 - spark.age / spark.lifespan;
        context.save();
        context.globalAlpha = Math.pow(remaining, 0.8) * 0.98;
        context.strokeStyle = spark.color;
        context.shadowColor = spark.color;
        context.shadowBlur = width < 600 ? 8 : 16;
        context.lineWidth = width < 600 ? 1.5 : 2.1;
        context.beginPath();
        context.moveTo(spark.lastX - spark.vx * 4, spark.lastY - spark.vy * 4);
        context.lineTo(spark.x, spark.y);
        context.stroke();
        context.restore();
        return true;
      });

      context.globalCompositeOperation = "source-over";
      frameId = window.requestAnimationFrame(animate);
    };

    const changeVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      } else if (frameId === 0) {
        previousTime = 0;
        frameId = window.requestAnimationFrame(animate);
      }
    };

    resize();
    // The first bursts appear immediately; subsequent fireworks fly up naturally.
    burst(width * 0.14, height * 0.16, COLORS[2], true);
    burst(width * 0.50, height * 0.13, COLORS[0], true);
    burst(width * 0.87, height * 0.16, COLORS[4], true);
    nextLaunch = 0;
    frameId = window.requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    document.addEventListener("visibilitychange", changeVisibility);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", changeVisibility);
      rockets = [];
      sparks = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="new-year-popup__fireworks"
      aria-hidden="true"
    />
  );
}
