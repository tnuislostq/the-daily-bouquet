"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface Burst {
  id: number;
  x: number;
  y: number;
}

export function CursorFollower() {
  const pathname = usePathname();
  const ringRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>("");
  const [pressed, setPressed] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    setCursorLabel("");
    setHovering(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let auraX = mouseX;
    let auraY = mouseY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      const labeled = target?.closest("[data-cursor]") as HTMLElement | null;
      const labelText = labeled?.getAttribute("data-cursor") || "";
      setCursorLabel(labelText);

      const isInteractive = Boolean(
        labeled ||
          target?.closest(
            "a, button, input, select, textarea, [role='button'], .interactive-card"
          )
      );
      setHovering(isInteractive);
    };

    const onDown = (e: MouseEvent) => {
      setPressed(true);
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    };

    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      auraX += (mouseX - auraX) * 0.08;
      auraY += (mouseY - auraY) * 0.08;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Soft blush ambient trailing aura */}
      <div
        ref={auraRef}
        className={`fixed top-0 left-0 w-24 h-24 rounded-full bg-[#C86446]/10 blur-xl transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Spring-trailing botanical ring or label badge */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full flex items-center justify-center transition-[width,height,border-color,background-color,opacity] duration-200 ease-out ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          cursorLabel
            ? "w-16 h-16 bg-[#1C2320]/90 text-[#FAF7F2] border border-[#C86446]/50 shadow-lg"
            : hovering
            ? "w-12 h-12 border-2 border-[#C86446] bg-[#C86446]/10"
            : "w-8 h-8 border-[1.5px] border-[#1C2320]/65 bg-transparent"
        } ${pressed ? "scale-75" : "scale-100"}`}
      >
        {cursorLabel && (
          <span className="text-[10px] font-bold uppercase tracking-widest">
            {cursorLabel}
          </span>
        )}
      </div>

      {/* Crisp center dot */}
      {!cursorLabel && (
        <div
          ref={dotRef}
          className={`fixed top-0 left-0 rounded-full transition-[width,height,background-color,opacity] duration-150 ${
            visible ? "opacity-100" : "opacity-0"
          } ${
            hovering
              ? "w-2 h-2 bg-[#C86446]"
              : "w-1.5 h-1.5 bg-[#1C2320]"
          }`}
        />
      )}

      {/* Click Petal Bloom Ripple */}
      {bursts.map((b) => (
        <span
          key={b.id}
          style={{ left: b.x, top: b.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-[#C86446] animate-cursor-bloom"
        />
      ))}
    </div>
  );
}
