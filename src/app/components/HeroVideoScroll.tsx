import React, { useEffect, useRef, useState, useCallback } from "react";
import { HeroSearchBar, SearchCriteria } from "./HeroSearchBar";

export interface HeroVideoScrollProps {
  videoSrc?: string;
  posterSrc?: string;
  agentName?: string;
  agentOffice?: string;
  agentHeadline?: string;
  onSearch?: (criteria: SearchCriteria) => void;
  onContactClick?: () => void;
}

interface MilestoneSubtitle {
  id: string;
  tag: string;
  title: string;
  description: string;
  start: number;
  fadeInEnd: number;
  fadeOutStart: number;
  end: number;
}

const MILESTONES: MilestoneSubtitle[] = [
  {
    id: "milestone-1",
    tag: "01 / L’Entrée",
    title: "El Umbral",
    description: "Acceso señorial y bienvenida contemporánea",
    start: 0.25,
    fadeInEnd: 0.33,
    fadeOutStart: 0.42,
    end: 0.50,
  },
  {
    id: "milestone-2",
    tag: "02 / Living Sanctuary",
    title: "Proporciones Atemporales",
    description: "Espacios sociales abiertos con acabados en piedra y madera noble",
    start: 0.50,
    fadeInEnd: 0.58,
    fadeOutStart: 0.67,
    end: 0.75,
  },
  {
    id: "milestone-3",
    tag: "03 / The Oasis",
    title: "Panorama Exterior",
    description: "Conexión integral con jardines y piscina privada",
    start: 0.75,
    fadeInEnd: 0.83,
    fadeOutStart: 0.92,
    end: 1.00,
  },
];

function calculateRangeOpacity(
  p: number,
  start: number,
  fadeInEnd: number,
  fadeOutStart: number,
  end: number
): number {
  if (p < start || p > end) return 0;
  if (p < fadeInEnd) return (p - start) / (fadeInEnd - start);
  if (p <= fadeOutStart) return 1;
  return 1 - (p - fadeOutStart) / (end - fadeOutStart);
}

export function HeroVideoScroll({
  videoSrc = "/assets/videos/hero-take.mp4",
  posterSrc = "/hero.png",
  agentName = "Century 21 Exclusive",
  agentOffice = "Century 21 Colombia",
  agentHeadline = "Propiedades extraordinarias seleccionadas para vidas excepcionales",
  onSearch,
}: HeroVideoScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isDesktop, setIsDesktop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const rafId = useRef<number | null>(null);

  // Responsive breakpoint check (>= 1024px according to UI-SPEC)
  useEffect(() => {
    const checkIsDesktop = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
    };

    checkIsDesktop();
    window.addEventListener("resize", checkIsDesktop);
    return () => window.removeEventListener("resize", checkIsDesktop);
  }, []);

  // Scrubbing loop via requestAnimationFrame
  const updateVideoProgress = useCallback(() => {
    if (!isDesktop) return;

    // Smooth interpolation towards targetProgress
    const diff = targetProgress.current - currentProgress.current;
    if (Math.abs(diff) > 0.0005) {
      currentProgress.current += diff * 0.2;
    } else {
      currentProgress.current = targetProgress.current;
    }

    const video = videoRef.current;
    if (video && video.duration && !isNaN(video.duration) && video.duration > 0) {
      const targetTime = currentProgress.current * video.duration;
      // Clamping to valid duration range
      const clampedTime = Math.max(0, Math.min(targetTime, video.duration - 0.02));
      if (Math.abs(video.currentTime - clampedTime) > 0.03) {
        video.currentTime = clampedTime;
      }
    }

    setScrollProgress(currentProgress.current);

    // Keep RAF alive if there's remaining interpolation
    if (Math.abs(targetProgress.current - currentProgress.current) > 0.0005) {
      rafId.current = requestAnimationFrame(updateVideoProgress);
    } else {
      rafId.current = null;
    }
  }, [isDesktop]);

  const scheduleUpdate = useCallback(() => {
    if (!rafId.current) {
      rafId.current = requestAnimationFrame(updateVideoProgress);
    }
  }, [updateVideoProgress]);

  // Scroll listener for Desktop pinned track
  useEffect(() => {
    if (!isDesktop) return;

    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;

      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top;
      const rawProgress = currentScroll / totalScrollable;
      const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);

      targetProgress.current = clampedProgress;
      scheduleUpdate();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [isDesktop, scheduleUpdate]);

  // Handle video mode transition between desktop scrub and mobile autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isDesktop) {
      video.pause();
      // Ensure video is ready for scrubbing
      if (video.readyState >= 2) {
        setVideoLoaded(true);
      }
    } else {
      video.currentTime = 0;
      video.play().catch(() => {
        // Autoplay may require user gesture on some devices
      });
    }
  }, [isDesktop]);

  // Search bar fade-out mechanics (UI-SPEC 5.2):
  // 0% - 15%: fully visible (opacity 1, translateY 0)
  // 15% - 25%: fade-out to opacity 0, translateY -30px
  // > 25%: hidden
  const searchFadeProgress = Math.min(Math.max((scrollProgress - 0.15) / 0.10, 0), 1);
  const searchOpacity = 1 - searchFadeProgress;
  const searchTranslateY = -searchFadeProgress * 30;
  const searchHidden = searchOpacity <= 0.01;

  // Initial editorial titles fade out between 0% and 15%
  const editorialFadeProgress = Math.min(Math.max(scrollProgress / 0.15, 0), 1);
  const editorialOpacity = 1 - editorialFadeProgress;
  const editorialTranslateY = -editorialFadeProgress * 25;

  return (
    <div
      ref={containerRef}
      id="hero"
      className={isDesktop ? "relative w-full h-[300vh]" : "relative w-full min-h-[100svh] overflow-hidden"}
      style={{ backgroundColor: "#252526" }}
    >
      {/* Pinned Viewport for Desktop (100vh sticky) or Fullscreen Mobile */}
      <div
        className={
          isDesktop
            ? "sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between"
            : "relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden"
        }
      >
        {/* Layer 0: Background Video */}
        <div className="absolute inset-0 z-0 bg-[#252526]">
          <video
            ref={videoRef}
            src={videoSrc}
            poster={posterSrc}
            muted
            playsInline
            loop={!isDesktop}
            autoPlay={!isDesktop}
            preload="auto"
            onLoadedMetadata={() => setVideoLoaded(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        </div>

        {/* Layer 10: Dark Vignette Overlay (UI-SPEC 1.1) */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(37, 37, 38, 0.2) 0%, rgba(37, 37, 38, 0.72) 100%)",
          }}
        />

        {/* Subtle cinematic gradient overlays for top header and bottom search clarity */}
        <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-[#071526]/85 to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-[#252526]/90 via-[#252526]/40 to-transparent z-10 pointer-events-none" />

        {/* Layer 20: Editorial Header & Brand Presence */}
        <div
          className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 md:pt-32 transition-all duration-150 ease-out"
          style={
            isDesktop
              ? {
                  opacity: editorialOpacity,
                  transform: `translateY(${editorialTranslateY}px)`,
                  pointerEvents: editorialOpacity > 0.1 ? "auto" : "none",
                }
              : undefined
          }
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252526]/60 border border-[#BEAF87]/30 backdrop-blur-sm mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#BEAF87] animate-pulse" />
              <span className="text-[11px] font-semibold text-[#BEAF87] tracking-[0.2em] uppercase">
                Colección Exclusiva Century 21
              </span>
            </div>

            <h1
              className="text-white text-3xl sm:text-5xl lg:text-6xl font-semibold leading-[1.12] tracking-tight mb-4 drop-shadow-md"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {agentName || agentOffice}
            </h1>

            <p className="text-[#E6E7E8] text-sm sm:text-lg max-w-2xl font-light leading-relaxed drop-shadow">
              {agentHeadline}
            </p>
          </div>
        </div>

        {/* Layer 20 (Center/Milestones): Architectural Walkthrough Indicators (Desktop Only) */}
        {isDesktop && (
          <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center px-4">
            {MILESTONES.map((milestone) => {
              const opacity = calculateRangeOpacity(
                scrollProgress,
                milestone.start,
                milestone.fadeInEnd,
                milestone.fadeOutStart,
                milestone.end
              );

              if (opacity <= 0.001) return null;

              return (
                <div
                  key={milestone.id}
                  className="absolute text-center max-w-xl px-6 py-5 rounded-2xl backdrop-blur-md transition-opacity duration-150"
                  style={{
                    opacity,
                    backgroundColor: "rgba(37, 37, 38, 0.7)",
                    border: "1px solid rgba(190, 175, 135, 0.3)",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
                    transform: `translateY(${(1 - opacity) * 15}px)`,
                  }}
                >
                  <p className="text-xs font-semibold text-[#BEAF87] tracking-[0.25em] uppercase mb-1.5">
                    {milestone.tag}
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl text-white font-normal italic tracking-wide mb-2"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {milestone.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#E6E7E8]/80 font-light max-w-md mx-auto">
                    {milestone.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Scroll Indicator Prompt (Visible at very top, disappears quickly) */}
        {isDesktop && scrollProgress < 0.08 && (
          <div
            className="absolute bottom-36 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-2 transition-opacity duration-300"
            style={{ opacity: Math.max(0, 1 - scrollProgress / 0.08) }}
          >
            <span className="text-[10px] text-[#BEAF87] tracking-[0.25em] uppercase font-medium">
              Desplace para explorar el recorrido
            </span>
            <div className="w-5 h-8 rounded-full border border-[#BEAF87]/40 flex items-start justify-center p-1">
              <div className="w-1 h-2 rounded-full bg-[#BEAF87] animate-bounce" />
            </div>
          </div>
        )}

        {/* Layer 30: Dark Glassmorphism Search Bar */}
        <div
          className={`relative z-30 w-full px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 ${
            isDesktop ? "" : "pt-8"
          }`}
          style={
            isDesktop
              ? {
                  opacity: searchOpacity,
                  transform: `translateY(${searchTranslateY}px)`,
                  pointerEvents: searchHidden ? "none" : "auto",
                  transition: "opacity 120ms ease-out, transform 120ms ease-out",
                }
              : undefined
          }
        >
          <HeroSearchBar onSearch={onSearch} />
        </div>
      </div>
    </div>
  );
}
