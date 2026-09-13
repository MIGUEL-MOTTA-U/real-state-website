import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Star,
  Award,
  Building2,
  Shield,
  Home,
  Key,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { HeroSearchBar, SearchCriteria } from "./HeroSearchBar";
import { AgentAvatar } from "./AgentAvatar";
import type { AgentProfile } from "../services/profile";

export interface HeroServiceItem {
  icon: LucideIcon;
  title: string;
  desc: string;
}

export interface HeroVideoScrollProps {
  videoSrc?: string;
  posterSrc?: string;
  agentName?: string;
  agentOffice?: string;
  agentHeadline?: string;
  profile?: AgentProfile;
  services?: HeroServiceItem[];
  onSearch?: (criteria: SearchCriteria) => void;
  onContactClick?: () => void;
}

const DEFAULT_SERVICES: HeroServiceItem[] = [
  {
    icon: Home,
    title: "Compra & Venta de Lujo",
    desc: "Representación personalizada en inmuebles de alto standing.",
  },
  {
    icon: Key,
    title: "Gestión de Arrendamiento Premium",
    desc: "Selección y administración de residencias exclusivas.",
  },
  {
    icon: TrendingUp,
    title: "Valoración Arquitectónica & Peritaje",
    desc: "Tasación experta de mercado y activos singulares.",
  },
  {
    icon: Shield,
    title: "Asesoría Legal Inmobiliaria",
    desc: "Blindaje contractual, estructuración patrimonial y debida diligencia.",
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
  profile,
  services,
  onSearch,
  onContactClick,
}: HeroVideoScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isDesktop, setIsDesktop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [, setVideoLoaded] = useState(false);

  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const rafId = useRef<number | null>(null);

  const effectiveServices = services && services.length > 0 ? services : DEFAULT_SERVICES;

  // Responsive breakpoint check (>= 1024px according to UI-SPEC-CR-003)
  useEffect(() => {
    const checkIsDesktop = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
    };

    checkIsDesktop();
    window.addEventListener("resize", checkIsDesktop);
    return () => window.removeEventListener("resize", checkIsDesktop);
  }, []);

  // Scrubbing loop via requestAnimationFrame with cinematic damping (lerp factor 0.09)
  const updateVideoProgress = useCallback(() => {
    if (!isDesktop) return;

    // Smooth continuous damping interpolation towards targetProgress (UI-SPEC 1)
    const diff = targetProgress.current - currentProgress.current;
    if (Math.abs(diff) > 0.0002) {
      currentProgress.current += diff * 0.09;
    } else {
      currentProgress.current = targetProgress.current;
    }

    const video = videoRef.current;
    if (video && video.duration && !isNaN(video.duration) && video.duration > 0) {
      const targetTime = currentProgress.current * video.duration;
      // Clamping to valid duration range
      const clampedTime = Math.max(0, Math.min(targetTime, video.duration - 0.02));
      if (Math.abs(video.currentTime - clampedTime) > 0.01) {
        video.currentTime = clampedTime;
      }
    }

    setScrollProgress(currentProgress.current);

    // Keep RAF loop active while interpolating
    if (Math.abs(targetProgress.current - currentProgress.current) > 0.0002) {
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
  // 0% - 15%: fully visible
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

  // Right Rail Dynamic Phases (UI-SPEC-CR-003 Section 3):
  // Phase 1: About / Asesoría de Alto Nivel (~22% - 54% scroll)
  const phase1Opacity = calculateRangeOpacity(scrollProgress, 0.22, 0.28, 0.48, 0.54);
  // Phase 2: Servicios Exclusivos (~55% - 88% scroll)
  const phase2Opacity = calculateRangeOpacity(scrollProgress, 0.55, 0.62, 0.82, 0.88);

  const displayAgentName = agentName || profile?.name || agentOffice;
  const displayAgentOffice = agentOffice || profile?.officeName || "Century 21 Colombia";
  const displayHeadline = agentHeadline || profile?.headline;
  const displayBio =
    profile?.bio ||
    profile?.presentation ||
    "Consultoría inmobiliaria certificada con amplia trayectoria en el mercado colombiano, especializada en propiedades de alto valor y asesoría integral de inversión.";

  return (
    <div
      ref={containerRef}
      id="hero"
      className={isDesktop ? "relative w-full h-[600vh]" : "relative w-full bg-[#252526]"}
      style={{ backgroundColor: "#252526" }}
    >
      {/* Invisible anchor targets for header/footer nav smooth scroll */}
      <div id="about" className="absolute top-[28%] left-0 w-0 h-0 pointer-events-none" />
      <div id="services" className="absolute top-[60%] left-0 w-0 h-0 pointer-events-none" />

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

        {/* Subtle cinematic gradient overlays */}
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
              {displayAgentName}
            </h1>

            <p className="text-[#E6E7E8] text-sm sm:text-lg max-w-2xl font-light leading-relaxed drop-shadow">
              {displayHeadline}
            </p>
          </div>
        </div>

        {/* Layer 20: Right Rail Side Panel (Desktop Only, UI-SPEC 2 & 3) */}
        {isDesktop && (
          <div className="absolute inset-y-0 right-0 z-20 pointer-events-none flex items-center justify-end pr-6 lg:pr-12 w-full">
            <div className="w-full max-w-md pointer-events-auto relative">
              {/* Phase 1: About / Asesoría de Alto Nivel (~25% a 54% scroll) */}
              {phase1Opacity > 0.001 && (
                <div
                  className="w-full rounded-2xl backdrop-blur-md p-6 sm:p-7 transition-all duration-150 select-none"
                  style={{
                    opacity: phase1Opacity,
                    backgroundColor: "rgba(37, 37, 38, 0.78)",
                    border: "1px solid rgba(190, 175, 135, 0.28)",
                    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
                    transform: `translateY(${(1 - phase1Opacity) * 16}px)`,
                  }}
                >
                  {/* Eyebrow */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full bg-[#BEAF87] animate-pulse" />
                    <p className="text-[11px] font-semibold text-[#BEAF87] tracking-[0.2em] uppercase">
                      Asesoría Inmobiliaria de Alto Nivel
                    </p>
                  </div>

                  {/* Agent Header with Avatar */}
                  <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[#BEAF87]/20">
                    <AgentAvatar
                      src={profile?.avatarUrl}
                      name={displayAgentName}
                      className="w-14 h-14 rounded-full ring-2 ring-[#BEAF87]/50 object-cover shadow-lg shrink-0"
                      textClass="text-lg"
                    />
                    <div className="min-w-0">
                      <h3
                        className="text-white text-lg sm:text-xl font-semibold leading-snug truncate"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {displayAgentName}
                      </h3>
                      <p className="text-[#BEAF87] text-xs font-medium tracking-wide truncate">
                        {displayAgentOffice}
                      </p>
                      {displayHeadline && (
                        <p className="text-[#E6E7E8]/70 text-[11px] truncate mt-0.5 font-light">
                          {displayHeadline}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bio Synthesis */}
                  <p className="text-[#E6E7E8]/90 text-xs sm:text-[13px] leading-relaxed mb-5 font-light">
                    {displayBio}
                  </p>

                  {/* Trust Badges */}
                  <div className="grid grid-cols-2 gap-2.5 mb-5">
                    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#252526]/60 border border-[#BEAF87]/20">
                      <Star size={13} className="text-[#BEAF87] shrink-0" />
                      <span className="text-[11px] text-[#E6E7E8] font-medium truncate">
                        {profile?.awardText || "Agente Gold C21"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#252526]/60 border border-[#BEAF87]/20">
                      <Award size={13} className="text-[#BEAF87] shrink-0" />
                      <span className="text-[11px] text-[#E6E7E8] font-medium truncate">
                        Certificado CIJ
                      </span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#252526]/60 border border-[#BEAF87]/20">
                      <Building2 size={13} className="text-[#BEAF87] shrink-0" />
                      <span className="text-[11px] text-[#E6E7E8] font-medium truncate">
                        Luxury Specialist
                      </span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#252526]/60 border border-[#BEAF87]/20">
                      <Shield size={13} className="text-[#BEAF87] shrink-0" />
                      <span className="text-[11px] text-[#E6E7E8] font-medium truncate">
                        Respaldo Legal
                      </span>
                    </div>
                  </div>

                  {/* Contact Action */}
                  {onContactClick && (
                    <button
                      type="button"
                      onClick={onContactClick}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#BEAF87]/20 hover:bg-[#BEAF87]/30 border border-[#BEAF87]/40 text-[#BEAF87] hover:text-white text-xs font-semibold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Solicitar Asesoría VIP</span>
                    </button>
                  )}
                </div>
              )}

              {/* Phase 2: Servicios Exclusivos (~55% a 88% scroll) */}
              {phase2Opacity > 0.001 && (
                <div
                  className="w-full rounded-2xl backdrop-blur-md p-6 sm:p-7 transition-all duration-150 select-none"
                  style={{
                    opacity: phase2Opacity,
                    backgroundColor: "rgba(37, 37, 38, 0.78)",
                    border: "1px solid rgba(190, 175, 135, 0.28)",
                    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
                    transform: `translateY(${(1 - phase2Opacity) * 16}px)`,
                  }}
                >
                  {/* Eyebrow */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-[#BEAF87] animate-pulse" />
                    <p className="text-[11px] font-semibold text-[#BEAF87] tracking-[0.2em] uppercase">
                      Servicios Exclusivos
                    </p>
                  </div>

                  {/* Title */}
                  <h3
                    className="text-white text-lg sm:text-xl font-semibold leading-snug mb-4"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Portafolio de Soluciones Integrales
                  </h3>

                  {/* 4 Pillars of Service */}
                  <div className="flex flex-col gap-2.5">
                    {effectiveServices.map((svc, idx) => {
                      const IconComponent = svc.icon;
                      return (
                        <div
                          key={idx}
                          className="group flex items-start gap-3 p-3 rounded-xl bg-[#252526]/50 hover:bg-[#252526]/80 border border-[#BEAF87]/20 hover:border-[#BEAF87]/60 transition-all duration-200 cursor-default"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#071526]/80 border border-[#BEAF87]/30 flex items-center justify-center shrink-0 group-hover:border-[#BEAF87] group-hover:text-[#BEAF87] text-[#BEAF87]/90 transition-colors duration-200">
                            <IconComponent size={16} />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-white text-xs sm:text-[13px] font-medium leading-tight group-hover:text-[#BEAF87] transition-colors duration-200">
                              {svc.title}
                            </h4>
                            <p className="text-[#E6E7E8]/70 text-[11px] leading-snug mt-0.5 font-light">
                              {svc.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Scroll Indicator Prompt (Visible at very top in Desktop) */}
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

      {/* Mobile Version: Compact Dark Glassmorphism Presentation without blocking initial view */}
      {!isDesktop && (
        <div className="relative z-20 px-4 py-8 max-w-lg mx-auto flex flex-col gap-6">
          {/* Mobile About Panel */}
          <div
            className="rounded-2xl backdrop-blur-md p-5 border shadow-xl"
            style={{
              backgroundColor: "rgba(37, 37, 38, 0.85)",
              borderColor: "rgba(190, 175, 135, 0.28)",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#BEAF87]" />
              <p className="text-[10px] font-semibold text-[#BEAF87] tracking-[0.2em] uppercase">
                Asesoría Inmobiliaria de Alto Nivel
              </p>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <AgentAvatar
                src={profile?.avatarUrl}
                name={displayAgentName}
                className="w-12 h-12 rounded-full ring-2 ring-[#BEAF87]/50 object-cover"
                textClass="text-sm"
              />
              <div className="min-w-0">
                <h3
                  className="text-white text-base font-semibold leading-tight truncate"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {displayAgentName}
                </h3>
                <p className="text-[#BEAF87] text-xs truncate">{displayAgentOffice}</p>
              </div>
            </div>
            <p className="text-[#E6E7E8]/80 text-xs leading-relaxed mb-4 font-light">
              {displayBio}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded bg-[#252526]/70 border border-[#BEAF87]/20 text-[10px] text-[#E6E7E8]">
                <Star size={11} className="text-[#BEAF87] shrink-0" />
                <span className="truncate">{profile?.awardText || "Agente Gold C21"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded bg-[#252526]/70 border border-[#BEAF87]/20 text-[10px] text-[#E6E7E8]">
                <Award size={11} className="text-[#BEAF87] shrink-0" />
                <span className="truncate">Certificado CIJ</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded bg-[#252526]/70 border border-[#BEAF87]/20 text-[10px] text-[#E6E7E8]">
                <Building2 size={11} className="text-[#BEAF87] shrink-0" />
                <span className="truncate">Luxury Specialist</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded bg-[#252526]/70 border border-[#BEAF87]/20 text-[10px] text-[#E6E7E8]">
                <Shield size={11} className="text-[#BEAF87] shrink-0" />
                <span className="truncate">Respaldo Legal</span>
              </div>
            </div>
          </div>

          {/* Mobile Services Panel */}
          <div
            className="rounded-2xl backdrop-blur-md p-5 border shadow-xl"
            style={{
              backgroundColor: "rgba(37, 37, 38, 0.85)",
              borderColor: "rgba(190, 175, 135, 0.28)",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#BEAF87]" />
              <p className="text-[10px] font-semibold text-[#BEAF87] tracking-[0.2em] uppercase">
                Servicios Exclusivos
              </p>
            </div>
            <h3
              className="text-white text-base font-semibold mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Portafolio de Soluciones
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {effectiveServices.map((svc, idx) => {
                const IconComponent = svc.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#252526]/60 border border-[#BEAF87]/20"
                  >
                    <div className="w-7 h-7 rounded bg-[#071526] flex items-center justify-center shrink-0 text-[#BEAF87]">
                      <IconComponent size={14} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white text-xs font-medium">{svc.title}</h4>
                      <p className="text-[#E6E7E8]/70 text-[10px] leading-tight line-clamp-2 mt-0.5">
                        {svc.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
