import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Check,
  ChevronDown,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  Phone,
  MessageCircle,
  Instagram,
  ArrowRight,
  MapPin,
  AlertCircle,
  CheckCircle2,
  EyeOff,
  Eye,
  Play,
  Pause,
  Globe,
  Home,
  Building2,
} from 'lucide-react';

import {
  WILAYAS_ALGERIE,
  getWilayaDeliveryFee,
  type DeliveryMode,
} from './data/wilayas';
import { TRANSLATIONS, type Lang, type TranslationSchema } from './i18n/translations';

import heroTravertinImg from './assets/stylus-hero-travertin.jpg';
import storyDuoDeskImg from './assets/story-duo-desk.jpg';
import storyCleaningKitImg from './assets/story-cleaning-kit.jpg';
import storyUsageHandImg from './assets/story-usage-hand.jpg';
import offerShowcaseImg from './assets/offer-showcase.jpg';
import orderPackThumbImg from './assets/order-pack-thumb.jpg';
import scrollVideo from './assets/stylus-scroll.mp4';

// ============================================================================
// CONFIGURATION & DONNÉES MÉTIER (Prêt pour API, Meta Pixel & WhatsApp)
// ============================================================================

const PRODUCT_CONFIG = {
  name: 'PACK TOUCH & CLEAN',
  unitPrice: 1990,
  contact: {
    phoneDisplay: '0550 00 00 00',
    phoneHref: 'tel:+213550000000',
    whatsappHref: 'https://wa.me/213550000000',
    instagramHandle: '@touchandclean.dz',
    instagramHref: 'https://instagram.com',
  },
  storageKey: 'touch_and_clean_orders_v1',
  /**
   * Configuration prête pour l'API NOEST Express (app.noest-dz.com).
   * En production, passer par un endpoint serverless (/api/noest-order)
   * afin de garder api_token et user_guid côté serveur.
   */
  noest: {
    enabled: false,
    endpoint: '/api/noest-order',
  },
};

// ============================================================================
// COUCHE ANALYTICS (META PIXEL) & PERSISTANCE COMMANDES (PRÊT POUR BACKEND)
// ============================================================================

declare global {
  interface Window {
    fbq?: (action: string, eventName: string, payload?: Record<string, unknown>) => void;
  }
}

const MetaPixel = {
  track(eventName: string, payload: Record<string, unknown> = {}) {
    try {
      if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
        window.fbq('track', eventName, payload);
      }
      if (typeof console !== 'undefined' && console.info) {
        console.info(`[MetaPixel] ${eventName}`, payload);
      }
    } catch {
      // Silencieux en cas de bloqueur de pub
    }
  },
};

interface OrderCustomer {
  fullName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  address: string;
  deliveryMode: DeliveryMode;
}

interface OrderInput {
  product: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  estimatedDeliveryFee: number;
  estimatedTotal: number;
  customer: OrderCustomer;
}

interface OrderRecord extends OrderInput {
  id: string;
  createdAt: string;
  status: string;
  paymentMethod: string;
  noestPayload: NoestOrderPayload;
}

interface NoestOrderPayload {
  reference: string;
  client: string;
  phone: string;
  adresse: string;
  wilaya_id: number;
  commune: string;
  montant: number;
  produit: string;
  poids: number;
  type_id: number;
  stop_desk: 0 | 1;
}

function normalizeAlgerianPhone(raw: string): string {
  const stripped = raw.replace(/[\s.-]/g, '');
  if (stripped.startsWith('+213')) {
    return `0${stripped.slice(4)}`;
  }
  if (stripped.startsWith('00213')) {
    return `0${stripped.slice(5)}`;
  }
  return stripped;
}

function buildNoestPayload(
  orderId: string,
  orderInput: OrderInput
): NoestOrderPayload {
  const { customer } = orderInput;
  const isDesk = customer.deliveryMode === 'desk';
  return {
    reference: orderId,
    client: customer.fullName,
    phone: customer.phone,
    adresse: isDesk
      ? `Stop Desk — ${customer.commune}`
      : customer.address,
    wilaya_id: Number.parseInt(customer.wilayaCode, 10) || 16,
    commune: customer.commune,
    montant: orderInput.estimatedTotal,
    produit: `${orderInput.product} x${orderInput.quantity}`,
    poids: 1,
    type_id: 1,
    stop_desk: isDesk ? 1 : 0,
  };
}

function buildWhatsAppOrderUrl(params: {
  orderId?: string;
  product: string;
  quantity: number;
  fullName: string;
  phone: string;
  wilayaLabel: string;
  commune: string;
  address: string;
  deliveryMode: DeliveryMode;
  totalAmount: number;
}) {
  const lines = [
    params.orderId
      ? `Bonjour, je confirme ma commande ${params.orderId} :`
      : 'Bonjour, je souhaite commander :',
    `• Produit : ${params.product} x${params.quantity}`,
    params.fullName ? `• Nom : ${params.fullName}` : '',
    params.phone ? `• Tél : ${params.phone}` : '',
    `• Wilaya : ${params.wilayaLabel}`,
    params.commune ? `• Commune : ${params.commune}` : '',
    `• Livraison : ${
      params.deliveryMode === 'desk' ? 'Stop Desk (Bureau)' : 'À domicile'
    }`,
    params.deliveryMode === 'home' && params.address
      ? `• Adresse : ${params.address}`
      : '',
    `• Total estimé : ${params.totalAmount} DA`,
  ].filter(Boolean);

  return `${PRODUCT_CONFIG.contact.whatsappHref}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

const OrderService = {
  generateOrderId() {
    const now = new Date();
    const y = now.getFullYear().toString().slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `TC-${y}${m}-${rand}`;
  },

  async createOrder(
    orderInput: OrderInput,
    storageErrors: Pick<
      TranslationSchema['order']['errors'],
      'storageInvalid' | 'storageVerify' | 'genericSubmit'
    >
  ): Promise<{ ok: true; order: OrderRecord } | { ok: false; error: string }> {
    const id = this.generateOrderId();
    const noestPayload = buildNoestPayload(id, orderInput);
    const orderRecord: OrderRecord = {
      id,
      createdAt: new Date().toISOString(),
      status: 'pending_confirmation',
      paymentMethod: 'COD',
      noestPayload,
      ...orderInput,
    };

    try {
      if (PRODUCT_CONFIG.noest.enabled) {
        const res = await fetch(PRODUCT_CONFIG.noest.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(noestPayload),
        });
        if (!res.ok) {
          throw new Error(storageErrors.genericSubmit);
        }
      }

      const existingRaw = window.localStorage.getItem(PRODUCT_CONFIG.storageKey);
      const existingOrders = existingRaw ? JSON.parse(existingRaw) : [];
      if (!Array.isArray(existingOrders)) {
        throw new Error(storageErrors.storageInvalid);
      }
      const updatedOrders = [orderRecord, ...existingOrders];
      window.localStorage.setItem(
        PRODUCT_CONFIG.storageKey,
        JSON.stringify(updatedOrders)
      );

      const verifyRaw = window.localStorage.getItem(PRODUCT_CONFIG.storageKey);
      if (!verifyRaw || !verifyRaw.includes(orderRecord.id)) {
        throw new Error(storageErrors.storageVerify);
      }

      return { ok: true, order: orderRecord };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error ? error.message : storageErrors.genericSubmit,
      };
    }
  },
};

function formatDZD(amount: number, lang: Lang) {
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return lang === 'ar'
    ? `\u2066${formatted}\u2069 ${TRANSLATIONS[lang].meta.currency}`
    : `${formatted} ${TRANSLATIONS[lang].meta.currency}`;
}

// ============================================================================
// HOOKS UTILITAIRES (REVEAL, PARALLAXE AU SCROLL & PROGRESSION DE PAGE)
// ============================================================================

function useReveal(reducedMotion: boolean, threshold = 0.15) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, threshold]);

  return [ref, visible] as const;
}

/**
 * Calcule une progression normalisée (-1 à +1) de l'élément dans le viewport
 * pour animer un effet parallaxe fluide via requestAnimationFrame.
 */
function useScrollParallax(reducedMotion: boolean) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setOffset(0);
      return;
    }
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.75)));
      setOffset(normalized);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return [ref, offset] as const;
}

function usePageScrollProgress(reducedMotion: boolean) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(0);
      return;
    }
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return progress;
}

// ============================================================================
// COMPOSANTS VISUELS PRODUIT (AVEC PHOTOS RÉELLES & EFFETS AU SCROLL)
// ============================================================================

function HeroStylusStage({
  reducedMotion,
  t,
}: {
  reducedMotion: boolean;
  t: TranslationSchema['hero'];
}) {
  const [stageRef, offset] = useScrollParallax(reducedMotion);
  const translateY = reducedMotion ? 0 : offset * 18;
  const scale = reducedMotion ? 1 : 1.05 - Math.abs(offset) * 0.03;

  return (
    <div ref={stageRef} className="relative w-full max-w-[580px] mx-auto select-none">
      <div className="relative aspect-[4/3] w-full rounded-[28px] bg-[#EFECE6] border border-[#E2DDD4] ring-1 ring-inset ring-white/25 overflow-hidden shadow-[0_28px_70px_-30px_rgba(17,17,17,0.24)]">
        <img
          src={heroTravertinImg}
          alt={t.imageAlt}
          className="w-full h-full object-cover will-change-transform"
          style={{
            transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
            transition: reducedMotion ? 'none' : 'transform 120ms ease-out',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/25 via-transparent to-transparent" />

        {/* Badges discrets en bas du cadre */}
        <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between text-[11px] tracking-wide uppercase text-[#111111] bg-[#F7F6F2]/90 backdrop-blur-sm px-3.5 py-2 rounded-full border border-[#E2DDD4]">
          <span>{t.stageLeftBadge}</span>
          <span className="text-[#8C6D46] font-semibold">{t.stageRightBadge}</span>
        </div>
      </div>
    </div>
  );
}

const TOTAL_SCROLL_FRAMES = 60;

function getFrameUrl(index: number) {
  const num = String(Math.max(1, Math.min(TOTAL_SCROLL_FRAMES, index + 1))).padStart(3, '0');
  return `/frames/frame_${num}.webp`;
}

/**
 * Section Vidéo pilotée au scroll via séquence WebP + Canvas (100% fluide sur iOS, Android et PC).
 */
function ScrollVideoShowcase({
  reducedMotion,
  t,
}: {
  reducedMotion: boolean;
  t: TranslationSchema['video'];
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: TOTAL_SCROLL_FRAMES }, () => null)
  );
  const lastDrawnFrameRef = useRef<number>(-1);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const [uiProgress, setUiProgress] = useState(0);
  const [isPlayingFallback, setIsPlayingFallback] = useState(false);

  const drawFrameIndex = (targetIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frames = framesRef.current;
    let img = frames[targetIdx];

    // Si la frame exacte n'est pas encore chargée, on cherche la plus proche déjà prête
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_SCROLL_FRAMES; offset++) {
        const prev = targetIdx - offset >= 0 ? frames[targetIdx - offset] : null;
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = targetIdx + offset < TOTAL_SCROLL_FRAMES ? frames[targetIdx + offset] : null;
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      lastDrawnFrameRef.current = targetIdx;
    }
  };

  // Préchargement progressif des 60 frames WebP (frame 1 en priorité pour affichage immédiat)
  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;

    const loadFrame = (idx: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameUrl(idx);
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (idx === 0 && lastDrawnFrameRef.current === -1) {
          drawFrameIndex(0);
        }
      };
      framesRef.current[idx] = img;
    };

    loadFrame(0);
    for (let i = 1; i < TOTAL_SCROLL_FRAMES; i++) {
      loadFrame(i);
    }

    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId: number | null = null;
    let lastUiUpdate = 0;

    const updateTargetFromScroll = () => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const scrollableDistance = container.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;

      const raw = -rect.top / scrollableDistance;
      targetProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    const tick = (now: number) => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const next = current + (target - current) * 0.22;
      currentProgressRef.current = next;

      const frameIdx = Math.min(
        TOTAL_SCROLL_FRAMES - 1,
        Math.max(0, Math.round(next * (TOTAL_SCROLL_FRAMES - 1)))
      );

      if (frameIdx !== lastDrawnFrameRef.current) {
        drawFrameIndex(frameIdx);
      }

      if (now - lastUiUpdate > 50) {
        lastUiUpdate = now;
        setUiProgress(Math.round(next * 100));
      }

      if (Math.abs(target - next) > 0.001) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      updateTargetFromScroll();
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    updateTargetFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const toggleFallbackPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlayingFallback(true);
    } else {
      video.pause();
      setIsPlayingFallback(false);
    }
  };

  const activeStepIndex = Math.min(
    t.steps.length - 1,
    Math.floor((uiProgress / 100) * t.steps.length)
  );

  return (
    <section
      id="details"
      ref={containerRef}
      aria-label={t.ariaSection}
      className={`border-t border-[#E6E2DA] bg-[#111111] text-[#F7F6F2] ${
        reducedMotion ? 'py-20 px-4 sm:px-6 lg:px-8' : 'relative h-[220vh]'
      }`}
    >
      <div
        className={
          reducedMotion
            ? 'max-w-6xl mx-auto'
            : 'sticky top-16 min-h-[calc(100svh-4rem)] flex items-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8'
        }
      >
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Colonne Vidéo / Canvas */}
          <div className="lg:col-span-7">
            <div className="relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#2A2927] bg-[#1B1C1E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] aspect-video">
              {reducedMotion ? (
                <video
                  ref={videoRef}
                  src={scrollVideo}
                  muted
                  playsInline
                  preload="metadata"
                  loop
                  className="w-full h-full object-cover"
                />
              ) : (
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={450}
                  aria-label={t.ariaCanvas}
                  className="w-full h-full object-cover block"
                />
              )}

              {/* Indicateur discret en surimpression */}
              <div className="absolute top-4 start-4 end-4 flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full bg-[#111111]/75 backdrop-blur-sm border border-white/10 text-[11px] uppercase tracking-[0.16em] text-[#E8E5DE]">
                  {reducedMotion ? t.badgePreview : t.badgeScroll}
                </span>
                {reducedMotion ? (
                  <button
                    type="button"
                    onClick={toggleFallbackPlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F6F2] text-[#111111] text-xs font-medium cursor-pointer"
                  >
                    {isPlayingFallback ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> {t.pause}
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> {t.play}
                      </>
                    )}
                  </button>
                ) : (
                  <span
                    dir="ltr"
                    className="px-2.5 py-1 rounded-full bg-[#111111]/75 backdrop-blur-sm border border-white/10 text-[11px] font-medium text-[#C5A476] tabular-nums"
                  >
                    {uiProgress}%
                  </span>
                )}
              </div>

              {!reducedMotion && (
                <div className="absolute bottom-0 inset-x-0 h-1 bg-white/10">
                  <div
                    className="h-full bg-[#C5A476] transition-[width] duration-75 ease-out"
                    style={{ width: `${uiProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Colonne Étapes synchronisées avec la vidéo */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C5A476] font-medium">
                {t.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2 leading-tight">
                {t.title}
              </h2>
            </div>

            <div className="space-y-3">
              {t.steps.map((step, idx) => {
                const isActive = reducedMotion || idx === activeStepIndex;
                return (
                  <div
                    key={step.label}
                    className={`rounded-2xl border p-4 transition-all duration-300 ${
                      isActive
                        ? 'bg-[#1B1C1E] border-[#C5A476]/60 opacity-100'
                        : 'bg-[#161719] border-[#2A2927] opacity-50'
                    }`}
                  >
                    <div className="text-[11px] uppercase tracking-[0.16em] text-[#C5A476] font-medium">
                      {step.label}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-[#F7F6F2] mt-1">
                      {step.title}
                    </div>
                    <p className="text-xs sm:text-sm text-[#B8B4AC] mt-1 leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SECTION STORYTELLING AU SCROLL (NARRATION ÉDITORIALE + PARALLAXE)
// ============================================================================

interface StoryBlockProps {
  step: string;
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
  visual?: React.ReactNode;
  reverse?: boolean;
  reducedMotion: boolean;
}

function StoryBlock({
  step,
  title,
  description,
  imageSrc,
  imageAlt,
  imagePosition = 'object-center',
  visual,
  reverse,
  reducedMotion,
}: StoryBlockProps) {
  const [revealRef, visible] = useReveal(reducedMotion, 0.18);
  const [parallaxRef, offset] = useScrollParallax(reducedMotion);

  const imgTranslateY = reducedMotion ? 0 : offset * 20;
  const imgScale = reducedMotion ? 1 : 1.07 - Math.abs(offset) * 0.03;

  return (
    <div
      ref={revealRef}
      className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
        reducedMotion
          ? ''
          : `transition-all duration-700 ease-out ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`
      }`}
    >
      <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
        <div
          ref={parallaxRef}
          className={`rounded-[24px] bg-[#EFECE6] border border-[#E2DDD4] ring-1 ring-inset ring-black/5 overflow-hidden shadow-[0_18px_45px_-28px_rgba(17,17,17,0.16)] transition-shadow duration-300 hover:shadow-[0_24px_55px_-28px_rgba(17,17,17,0.22)] ${
            imageSrc
              ? 'aspect-[4/3]'
              : 'p-8 sm:p-10 aspect-[16/11] flex items-center justify-center'
          }`}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={imageAlt || title}
              loading="lazy"
              className={`w-full h-full object-cover ${imagePosition} will-change-transform`}
              style={{
                transform: `translate3d(0, ${imgTranslateY}px, 0) scale(${imgScale})`,
                transition: reducedMotion ? 'none' : 'transform 120ms ease-out',
              }}
            />
          ) : (
            visual
          )}
        </div>
      </div>

      <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
        <span className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
          {step}
        </span>
        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111] mt-3 leading-snug">
          {title}
        </h3>
        <p className="text-base text-[#5A5854] mt-4 leading-relaxed max-w-lg">
          {description}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// APPLICATION PRINCIPALE
// ============================================================================

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'ar' || urlLang === 'fr') return urlLang;
      try {
        const saved = window.localStorage.getItem('touch_and_clean_lang');
        if (saved === 'ar' || saved === 'fr') return saved;
      } catch {
        // Ignorer si localStorage indisponible
      }
    }
    return 'fr';
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.meta.title;
    try {
      window.localStorage.setItem('touch_and_clean_lang', lang);
    } catch {
      // Ignorer si localStorage indisponible
    }
  }, [lang, t.meta.title]);

  const toggleLang = () => {
    setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  };

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const pageScrollProgress = usePageScrollProgress(reducedMotion);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    deliveryMode: 'home' as DeliveryMode,
    wilayaCode: '16',
    commune: '',
    address: '',
    quantity: 1,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [hasTrackedCheckout, setHasTrackedCheckout] = useState(false);

  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [isOrderSectionVisible, setIsOrderSectionVisible] = useState(false);
  const orderSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    MetaPixel.track('PageView', { content_name: PRODUCT_CONFIG.name });
  }, []);

  useEffect(() => {
    const el = orderSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsOrderSectionVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectedWilaya = useMemo(
    () =>
      WILAYAS_ALGERIE.find((w) => w.code === formData.wilayaCode) ||
      WILAYAS_ALGERIE[15],
    [formData.wilayaCode]
  );

  const subtotal = PRODUCT_CONFIG.unitPrice * formData.quantity;
  const deliveryFee = getWilayaDeliveryFee(selectedWilaya, formData.deliveryMode);
  const totalAmount = subtotal + deliveryFee;

  useEffect(() => {
    if (isOrderSectionVisible && !hasTrackedCheckout) {
      MetaPixel.track('InitiateCheckout', {
        content_name: PRODUCT_CONFIG.name,
        value: totalAmount,
        currency: 'DZD',
      });
      setHasTrackedCheckout(true);
    }
  }, [isOrderSectionVisible, hasTrackedCheckout, totalAmount]);

  const scrollToOrder = () => {
    if (!hasTrackedCheckout) {
      MetaPixel.track('InitiateCheckout', {
        content_name: PRODUCT_CONFIG.name,
        value: totalAmount,
        currency: 'DZD',
      });
      setHasTrackedCheckout(true);
    }
    orderSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 3) {
      errors.fullName = t.order.errors.fullName;
    }
    const cleanPhone = normalizeAlgerianPhone(formData.phone);
    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      errors.phone = t.order.errors.phone;
    }
    if (!formData.wilayaCode) {
      errors.wilayaCode = t.order.errors.wilayaCode;
    }
    if (!formData.commune.trim() || formData.commune.trim().length < 2) {
      errors.commune = t.order.errors.commune;
    }
    if (
      formData.deliveryMode === 'home' &&
      (!formData.address.trim() || formData.address.trim().length < 5)
    ) {
      errors.address = t.order.errors.address;
    }
    return errors;
  };

  const handleFieldChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    const payload: OrderInput = {
      product: PRODUCT_CONFIG.name,
      unitPrice: PRODUCT_CONFIG.unitPrice,
      quantity: formData.quantity,
      subtotal,
      estimatedDeliveryFee: deliveryFee,
      estimatedTotal: totalAmount,
      customer: {
        fullName: formData.fullName.trim(),
        phone: normalizeAlgerianPhone(formData.phone),
        deliveryMode: formData.deliveryMode,
        wilayaCode: selectedWilaya.code,
        wilayaName: selectedWilaya.nameFr,
        commune: formData.commune.trim(),
        address:
          formData.deliveryMode === 'desk' ? '' : formData.address.trim(),
      },
    };

    const result = await OrderService.createOrder(payload, t.order.errors);
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setConfirmedOrder(result.order);
    MetaPixel.track('Purchase', {
      content_name: PRODUCT_CONFIG.name,
      value: totalAmount,
      currency: 'DZD',
      num_items: formData.quantity,
      order_id: result.order.id,
    });
  };

  const resetForNewOrder = () => {
    setConfirmedOrder(null);
    setFormData({
      fullName: '',
      phone: '',
      deliveryMode: 'home',
      wilayaCode: '16',
      commune: '',
      address: '',
      quantity: 1,
    });
    setFormErrors({});
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111111] font-sans antialiased selection:bg-[#8C6D46]/20 selection:text-[#111111]">
      {/* ====================================================================
          1. HEADER MINIMALISTE FIXE + BARRE DE PROGRESSION AU SCROLL
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/90 backdrop-blur-md border-b border-[#E6E2DA]">
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="h-[2px] bg-[#8C6D46] transition-[width] duration-75 ease-out"
            style={{ width: `${pageScrollProgress}%` }}
          />
        )}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <a
            href="#top"
            dir="ltr"
            className="text-sm sm:text-base font-semibold tracking-[0.14em] uppercase text-[#111111]"
          >
            TOUCH &amp; CLEAN
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#5A5854]">
            <a href="#details" className="hover:text-[#111111] transition-colors">
              {t.nav.details}
            </a>
            <a href="#offre" className="hover:text-[#111111] transition-colors">
              {t.nav.pack}
            </a>
            <a href="#faq" className="hover:text-[#111111] transition-colors">
              {t.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t.nav.switchLangLabel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8D3C9] bg-[#F7F6F2] text-xs font-medium text-[#111111] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#8C6D46]" />
              <span>{t.nav.switchLangText}</span>
            </button>

            <button
              type="button"
              onClick={scrollToOrder}
              className="px-4 py-2 rounded-full bg-[#111111] text-[#F7F6F2] text-xs sm:text-sm font-medium hover:bg-[#2A2927] transition-colors cursor-pointer"
            >
              {t.nav.orderCta}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="pb-24 md:pb-0">
        {/* ====================================================================
            2. HERO SECTION
        ==================================================================== */}
        <section className="pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFECE6] border border-[#E2DDD4] text-[11px] uppercase tracking-[0.16em] text-[#5A5854] mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8C6D46]" />
                {t.hero.badge}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-[#111111] leading-[1.08]">
                {t.hero.titleLine1}
                <br />
                {t.hero.titleLine2}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#5A5854] leading-relaxed max-w-lg">
                {t.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]">
                  {formatDZD(PRODUCT_CONFIG.unitPrice, lang)}
                </span>
                <span className="text-sm text-[#5A5854]">{t.hero.codNote}</span>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:items-center">
                <button
                  type="button"
                  onClick={scrollToOrder}
                  className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#111111] text-[#F7F6F2] text-sm sm:text-base font-medium hover:bg-[#2A2927] transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {t.hero.ctaPrimary}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
                <a
                  href="#details"
                  className="w-full sm:w-auto px-6 py-4 rounded-full border border-[#D8D3C9] text-[#111111] text-sm font-medium hover:bg-[#EFECE6] transition-colors text-center"
                >
                  {t.hero.ctaSecondary}
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E6E2DA] grid grid-cols-2 gap-4 text-xs sm:text-sm text-[#5A5854]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>{t.hero.trustNoOnlinePay}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>{t.hero.trustDelivery}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <HeroStylusStage reducedMotion={reducedMotion} t={t.hero} />
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. SECTION COMMANDE RAPIDE (PARCOURS E-COMMERCE ALGÉRIEN COD / NOEST)
        ==================================================================== */}
        <section
          id="commander"
          ref={orderSectionRef}
          className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#FFFFFF]"
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8 sm:mb-10">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                {t.order.eyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] mt-2">
                {t.order.title}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5854] mt-3">
                {t.order.subtitle}
              </p>
            </div>

            {confirmedOrder ? (
              <div className="rounded-[24px] bg-[#F7F6F2] border border-[#D8D3C9] p-6 sm:p-10 text-center">
                <div className="w-12 h-12 rounded-full bg-[#111111] text-[#F7F6F2] flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8C6D46] font-medium">
                  {t.order.confirmed.eyebrow}
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-2">
                  {t.order.confirmed.greetingPrefix}{' '}
                  {confirmedOrder.customer.fullName}
                </h3>
                <p className="text-sm text-[#5A5854] mt-3 max-w-md mx-auto leading-relaxed">
                  {t.order.confirmed.messagePart1}{' '}
                  <strong dir="ltr" className="text-[#111111] inline-block">
                    {confirmedOrder.id}
                  </strong>{' '}
                  {t.order.confirmed.messagePart2}{' '}
                  <strong dir="ltr" className="text-[#111111] inline-block">
                    {confirmedOrder.customer.phone}
                  </strong>{' '}
                  {t.order.confirmed.messagePart3}
                </p>

                <div className="mt-7 rounded-2xl bg-[#FFFFFF] border border-[#E6E2DA] p-5 text-start text-sm space-y-2.5 max-w-md mx-auto">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5A5854]">
                      {t.order.confirmed.productLabel}
                    </span>
                    <span className="font-medium text-[#111111]">
                      {t.meta.productName} × {confirmedOrder.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5A5854]">
                      {t.order.confirmed.destinationLabel}
                    </span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.customer.wilayaCode} —{' '}
                      {(() => {
                        const w = WILAYAS_ALGERIE.find(
                          (item) =>
                            item.code === confirmedOrder.customer.wilayaCode
                        );
                        return w
                          ? lang === 'ar'
                            ? w.nameAr
                            : w.nameFr
                          : confirmedOrder.customer.wilayaName;
                      })()}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5A5854]">
                      {t.order.confirmed.deliveryModeLabel}
                    </span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.customer.deliveryMode === 'desk'
                        ? t.order.fields.deliveryDesk
                        : t.order.fields.deliveryHome}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5A5854]">
                      {t.order.confirmed.communeLabel}
                    </span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.customer.commune}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-[#E6E2DA] flex justify-between gap-3 text-base font-semibold">
                    <span>{t.order.confirmed.totalLabel}</span>
                    <span>{formatDZD(confirmedOrder.estimatedTotal, lang)}</span>
                  </div>
                </div>

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={buildWhatsAppOrderUrl({
                      orderId: confirmedOrder.id,
                      product: t.meta.productName,
                      quantity: confirmedOrder.quantity,
                      fullName: confirmedOrder.customer.fullName,
                      phone: confirmedOrder.customer.phone,
                      wilayaLabel: `${confirmedOrder.customer.wilayaCode} - ${confirmedOrder.customer.wilayaName}`,
                      commune: confirmedOrder.customer.commune,
                      address: confirmedOrder.customer.address,
                      deliveryMode: confirmedOrder.customer.deliveryMode,
                      totalAmount: confirmedOrder.estimatedTotal,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#111111] text-[#F7F6F2] text-sm font-medium hover:bg-[#2A2927] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t.order.confirmed.whatsappConfirmCta}
                  </a>
                  <button
                    type="button"
                    onClick={resetForNewOrder}
                    className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#D8D3C9] text-sm font-medium text-[#111111] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                  >
                    {t.order.confirmed.newOrderCta}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-[24px] bg-[#F7F6F2] border border-[#E6E2DA] p-6 sm:p-10 space-y-6"
              >
                <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E6E2DA]">
                  <img
                    src={orderPackThumbImg}
                    alt={t.meta.productName}
                    loading="lazy"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E2DDD4]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#111111] truncate">
                      {t.meta.productName}
                    </div>
                    <div className="text-xs text-[#8C6D46] mt-0.5">
                      {t.hero.stageLeftBadge} • {t.hero.stageRightBadge}
                    </div>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-[#111111] shrink-0">
                    {formatDZD(PRODUCT_CONFIG.unitPrice, lang)}
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      {t.order.fields.fullNameLabel}
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder={t.order.fields.fullNamePlaceholder}
                      value={formData.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      className={`w-full px-4 py-3.5 rounded-xl bg-[#FFFFFF] border text-sm text-[#111111] placeholder:text-[#9A968E] focus:outline-none focus:ring-2 focus:ring-[#111111]/15 ${
                        formErrors.fullName ? 'border-red-400' : 'border-[#DDD8CE]'
                      }`}
                    />
                    {formErrors.fullName && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      {t.order.fields.phoneLabel}
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={t.order.fields.phonePlaceholder}
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      className={`w-full px-4 py-3.5 rounded-xl bg-[#FFFFFF] border text-sm text-[#111111] placeholder:text-[#9A968E] rtl:text-right focus:outline-none focus:ring-2 focus:ring-[#111111]/15 ${
                        formErrors.phone ? 'border-red-400' : 'border-[#DDD8CE]'
                      }`}
                    />
                    {formErrors.phone && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2">
                    {t.order.fields.deliveryModeLabel}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['home', 'desk'] as const).map((mode) => {
                      const active = formData.deliveryMode === mode;
                      const fee = getWilayaDeliveryFee(selectedWilaya, mode);
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleFieldChange('deliveryMode', mode)}
                          className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-start transition-all cursor-pointer ${
                            active
                              ? 'bg-[#FFFFFF] border-[#111111] ring-1 ring-[#111111]'
                              : 'bg-[#FFFFFF]/70 border-[#DDD8CE] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-[#111111] text-[#F7F6F2]'
                                  : 'bg-[#EFECE6] text-[#5A5854]'
                              }`}
                            >
                              {mode === 'home' ? (
                                <Home className="w-4 h-4" />
                              ) : (
                                <Building2 className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#111111] truncate">
                                {mode === 'home'
                                  ? t.order.fields.deliveryHome
                                  : t.order.fields.deliveryDesk}
                              </div>
                              <div className="text-xs text-[#5A5854] truncate">
                                {mode === 'home'
                                  ? t.order.fields.deliveryHomeDesc
                                  : t.order.fields.deliveryDeskDesc}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-[#8C6D46] shrink-0">
                            {formatDZD(fee, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="wilaya"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      {t.order.fields.wilayaLabel}
                    </label>
                    <div className="relative">
                      <select
                        id="wilaya"
                        value={formData.wilayaCode}
                        onChange={(e) =>
                          handleFieldChange('wilayaCode', e.target.value)
                        }
                        className="w-full appearance-none px-4 py-3.5 pe-10 rounded-xl bg-[#FFFFFF] border border-[#DDD8CE] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
                      >
                        {WILAYAS_ALGERIE.map((w) => (
                          <option key={w.code} value={w.code}>
                            {w.code} — {lang === 'ar' ? w.nameAr : w.nameFr} (
                            {formatDZD(
                              getWilayaDeliveryFee(w, formData.deliveryMode),
                              lang
                            )}
                            )
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#5A5854] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="commune"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      {t.order.fields.communeLabel}
                    </label>
                    <input
                      id="commune"
                      type="text"
                      placeholder={t.order.fields.communePlaceholder}
                      value={formData.commune}
                      onChange={(e) => handleFieldChange('commune', e.target.value)}
                      className={`w-full px-4 py-3.5 rounded-xl bg-[#FFFFFF] border text-sm text-[#111111] placeholder:text-[#9A968E] focus:outline-none focus:ring-2 focus:ring-[#111111]/15 ${
                        formErrors.commune ? 'border-red-400' : 'border-[#DDD8CE]'
                      }`}
                    />
                    {formErrors.commune && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {formErrors.commune}
                      </p>
                    )}
                  </div>
                </div>

                {formData.deliveryMode === 'home' && (
                  <div>
                    <label
                      htmlFor="address"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      {t.order.fields.addressLabel} *
                    </label>
                    <input
                      id="address"
                      type="text"
                      autoComplete="street-address"
                      placeholder={t.order.fields.addressPlaceholder}
                      value={formData.address}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                      className={`w-full px-4 py-3.5 rounded-xl bg-[#FFFFFF] border text-sm text-[#111111] placeholder:text-[#9A968E] focus:outline-none focus:ring-2 focus:ring-[#111111]/15 ${
                        formErrors.address ? 'border-red-400' : 'border-[#DDD8CE]'
                      }`}
                    />
                    {formErrors.address && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {formErrors.address}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#FFFFFF] border border-[#DDD8CE]">
                  <div>
                    <span className="text-sm font-medium text-[#111111]">
                      {t.order.fields.quantityLabel}
                    </span>
                    <p className="text-xs text-[#5A5854]">
                      {formatDZD(PRODUCT_CONFIG.unitPrice, lang)}{' '}
                      {t.order.fields.perPack}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={t.order.fields.decreaseQty}
                      onClick={() =>
                        handleFieldChange(
                          'quantity',
                          Math.max(1, formData.quantity - 1)
                        )
                      }
                      className="w-9 h-9 rounded-full border border-[#DDD8CE] flex items-center justify-center text-[#111111] hover:bg-[#EFECE6] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                      {formData.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={t.order.fields.increaseQty}
                      onClick={() =>
                        handleFieldChange(
                          'quantity',
                          Math.min(10, formData.quantity + 1)
                        )
                      }
                      className="w-9 h-9 rounded-full border border-[#DDD8CE] flex items-center justify-center text-[#111111] hover:bg-[#EFECE6] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E2DA] p-5 space-y-3 text-sm">
                  <div className="flex justify-between text-[#5A5854]">
                    <span>
                      {t.meta.productName} × {formData.quantity}
                    </span>
                    <span className="text-[#111111] font-medium">
                      {formatDZD(subtotal, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A5854]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8C6D46]" />
                      {t.order.summary.deliveryPrefix} (
                      {lang === 'ar'
                        ? selectedWilaya.nameAr
                        : selectedWilaya.nameFr}
                      {' · '}
                      {formData.deliveryMode === 'desk'
                        ? t.order.fields.deliveryDesk
                        : t.order.fields.deliveryHome}
                      )
                    </span>
                    <span className="text-[#111111] font-medium">
                      {formatDZD(deliveryFee, lang)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7A7770]">
                    {t.order.summary.estimatedNote}
                  </p>
                  <div className="pt-3 border-t border-[#E6E2DA] flex justify-between items-baseline">
                    <span className="font-semibold text-[#111111]">
                      {t.order.summary.totalLabel}
                    </span>
                    <span className="text-xl font-semibold text-[#111111]">
                      {formatDZD(totalAmount, lang)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 px-6 rounded-full bg-[#111111] text-[#F7F6F2] text-sm sm:text-base font-medium hover:bg-[#2A2927] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {isSubmitting
                      ? t.order.summary.submitLoading
                      : t.order.summary.submitIdle}
                  </button>

                  <a
                    href={buildWhatsAppOrderUrl({
                      product: t.meta.productName,
                      quantity: formData.quantity,
                      fullName: formData.fullName.trim(),
                      phone: normalizeAlgerianPhone(formData.phone),
                      wilayaLabel: `${selectedWilaya.code} - ${selectedWilaya.nameFr}`,
                      commune: formData.commune.trim(),
                      address: formData.address.trim(),
                      deliveryMode: formData.deliveryMode,
                      totalAmount,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-6 rounded-full border border-[#D8D3C9] bg-[#FFFFFF] text-[#111111] text-sm font-medium hover:bg-[#EFECE6] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 text-[#8C6D46]" />
                    {t.order.summary.whatsappOrderCta}
                  </a>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* ====================================================================
            4. VIDÉO PILOTÉE AU SCROLL (SCROLL-SCRUBBING)
        ==================================================================== */}
        <ScrollVideoShowcase reducedMotion={reducedMotion} t={t.video} />

        {/* ====================================================================
            4. SCROLL STORYTELLING (NARRATION VISUELLE AVEC PARALLAXE)
        ==================================================================== */}
        <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#FFFFFF]">
          <div className="max-w-6xl mx-auto space-y-20 md:space-y-28">
            <StoryBlock
              reducedMotion={reducedMotion}
              step={t.stories[0].step}
              title={t.stories[0].title}
              description={t.stories[0].description}
              imageSrc={storyDuoDeskImg}
              imageAlt={t.stories[0].imageAlt}
            />

            <StoryBlock
              reducedMotion={reducedMotion}
              reverse
              step={t.stories[1].step}
              title={t.stories[1].title}
              description={t.stories[1].description}
              imageSrc={storyCleaningKitImg}
              imageAlt={t.stories[1].imageAlt}
            />

            <StoryBlock
              reducedMotion={reducedMotion}
              step={t.stories[2].step}
              title={t.stories[2].title}
              description={t.stories[2].description}
              imageSrc={storyUsageHandImg}
              imageAlt={t.stories[2].imageAlt}
            />
          </div>
        </section>

        {/* ====================================================================
            5. SECTION OFFRE (VALEUR DU PACK)
        ==================================================================== */}
        <section
          id="offre"
          className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#F7F6F2]"
        >
          <div className="max-w-5xl mx-auto">
            <div className="rounded-[28px] bg-[#111111] text-[#F7F6F2] p-8 sm:p-12 lg:p-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#C5A476] font-medium">
                    {t.offer.eyebrow}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mt-3">
                    {t.offer.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#B8B4AC] mt-4 leading-relaxed">
                    {t.offer.description}
                  </p>

                  <ul className="mt-7 space-y-3 text-sm text-[#E8E5DE]">
                    {t.offer.items.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-[#C5A476] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 lg:border-s lg:border-[#2A2927] lg:ps-10 space-y-6">
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#2A2927] bg-[#18191B]">
                    <img
                      src={offerShowcaseImg}
                      alt={t.offer.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent" />
                  </div>

                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#A39F97]">
                      {t.offer.priceLabel}
                    </div>
                    <div className="text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
                      {formatDZD(PRODUCT_CONFIG.unitPrice, lang)}
                    </div>
                    <p className="text-xs text-[#A39F97] mt-2 leading-relaxed">
                      {t.offer.deliveryNote}
                    </p>

                    <button
                      type="button"
                      onClick={scrollToOrder}
                      className="mt-6 w-full py-4 px-6 rounded-full bg-[#F7F6F2] text-[#111111] text-sm font-semibold hover:bg-[#EFECE6] active:scale-[0.99] transition-all shadow-lg shadow-black/20 cursor-pointer"
                    >
                      {t.offer.cta}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            7. FAQ COURTE
        ==================================================================== */}
        <section
          id="faq"
          className="py-20 md:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#F7F6F2]"
        >
          <div className="max-w-3xl mx-auto">
            <div className="mb-10">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                {t.faq.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111] mt-2">
                {t.faq.title}
              </h2>
            </div>

            <div className="divide-y divide-[#E2DDD4] border-y border-[#E2DDD4]">
              {t.faq.items.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-start cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-medium text-[#111111]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5A5854] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-[#5A5854] leading-relaxed pe-6">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* ====================================================================
          FOOTER SOBRE & CONTRÔLE D'ACCESSIBILITÉ
      ==================================================================== */}
      <footer className="border-t border-[#E6E2DA] bg-[#EFECE6] py-12 px-4 sm:px-6 lg:px-8 mb-16 md:mb-0">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div
              dir="ltr"
              className="text-sm font-semibold tracking-[0.14em] uppercase text-[#111111] inline-block"
            >
              TOUCH &amp; CLEAN
            </div>
            <p className="text-xs text-[#5A5854] mt-2">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#5A5854]">
            <a
              href={PRODUCT_CONFIG.contact.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#8C6D46]" />
              <span dir="ltr">{PRODUCT_CONFIG.contact.phoneDisplay}</span>
            </a>
            <a
              href={PRODUCT_CONFIG.contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#8C6D46]" />
              {t.footer.whatsapp}
            </a>
            <a
              href={PRODUCT_CONFIG.contact.instagramHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <Instagram className="w-4 h-4 text-[#8C6D46]" />
              <span dir="ltr">{PRODUCT_CONFIG.contact.instagramHandle}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setReducedMotion((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs text-[#5A5854] hover:text-[#111111] px-3 py-1.5 rounded-full border border-[#D8D3C9] bg-[#F7F6F2] cursor-pointer"
          >
            {reducedMotion ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                {t.footer.reducedMotionOn}
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                {t.footer.reducedMotionOff}
              </>
            )}
          </button>
        </div>
      </footer>

      {/* ====================================================================
          8. BARRE FLOTTANTE MOBILE (MASQUÉE DANS LA SECTION COMMANDE)
      ==================================================================== */}
      {!isOrderSectionVisible && !confirmedOrder && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#F7F6F2]/95 backdrop-blur-md border-t border-[#E2DDD4] px-4 py-3">
          <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#5A5854]">
                {t.mobileBar.label}
              </div>
              <div className="text-base font-semibold text-[#111111]">
                {formatDZD(PRODUCT_CONFIG.unitPrice, lang)}
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToOrder}
              className="px-6 py-3 rounded-full bg-[#111111] text-[#F7F6F2] text-sm font-medium active:scale-[0.98] transition-transform cursor-pointer"
            >
              {t.mobileBar.cta}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
