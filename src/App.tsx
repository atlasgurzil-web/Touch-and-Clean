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
} from 'lucide-react';

import heroTravertinImg from './assets/stylus-hero-travertin.jpg';
import storyDuoDeskImg from './assets/story-duo-desk.jpg';
import storyCleaningKitImg from './assets/story-cleaning-kit.jpg';
import storyUsageHandImg from './assets/story-usage-hand.jpg';
import scrollVideo from './assets/stylus-scroll.mp4';

// ============================================================================
// CONFIGURATION & DONNÉES MÉTIER (Prêt pour API, Meta Pixel & WhatsApp)
// ============================================================================

const PRODUCT_CONFIG = {
  name: 'PACK TOUCH & CLEAN',
  unitPrice: 1990,
  currency: 'DA',
  contact: {
    phoneDisplay: '0550 00 00 00',
    phoneHref: 'tel:+213550000000',
    whatsappHref: 'https://wa.me/213550000000',
    instagramHandle: '@touchandclean.dz',
    instagramHref: 'https://instagram.com',
  },
  storageKey: 'touch_and_clean_orders_v1',
};

// Liste officielle des 58 wilayas d'Algérie avec tarifs de livraison estimatifs (DA)
const WILAYAS_ALGERIE = [
  { code: '01', name: 'Adrar', fee: 1100 },
  { code: '02', name: 'Chlef', fee: 600 },
  { code: '03', name: 'Laghouat', fee: 850 },
  { code: '04', name: 'Oum El Bouaghi', fee: 650 },
  { code: '05', name: 'Batna', fee: 650 },
  { code: '06', name: 'Béjaïa', fee: 600 },
  { code: '07', name: 'Biskra', fee: 800 },
  { code: '08', name: 'Béchar', fee: 1000 },
  { code: '09', name: 'Blida', fee: 500 },
  { code: '10', name: 'Bouira', fee: 600 },
  { code: '11', name: 'Tamanrasset', fee: 1200 },
  { code: '12', name: 'Tébessa', fee: 700 },
  { code: '13', name: 'Tlemcen', fee: 650 },
  { code: '14', name: 'Tiaret', fee: 700 },
  { code: '15', name: 'Tizi Ouzou', fee: 600 },
  { code: '16', name: 'Alger', fee: 500 },
  { code: '17', name: 'Djelfa', fee: 800 },
  { code: '18', name: 'Jijel', fee: 650 },
  { code: '19', name: 'Sétif', fee: 600 },
  { code: '20', name: 'Saïda', fee: 700 },
  { code: '21', name: 'Skikda', fee: 650 },
  { code: '22', name: 'Sidi Bel Abbès', fee: 650 },
  { code: '23', name: 'Annaba', fee: 600 },
  { code: '24', name: 'Guelma', fee: 650 },
  { code: '25', name: 'Constantine', fee: 600 },
  { code: '26', name: 'Médéa', fee: 600 },
  { code: '27', name: 'Mostaganem', fee: 650 },
  { code: '28', name: "M'Sila", fee: 700 },
  { code: '29', name: 'Mascara', fee: 650 },
  { code: '30', name: 'Ouargla', fee: 950 },
  { code: '31', name: 'Oran', fee: 600 },
  { code: '32', name: 'El Bayadh', fee: 900 },
  { code: '33', name: 'Illizi', fee: 1200 },
  { code: '34', name: 'Bordj Bou Arréridj', fee: 650 },
  { code: '35', name: 'Boumerdès', fee: 500 },
  { code: '36', name: 'El Tarf', fee: 650 },
  { code: '37', name: 'Tindouf', fee: 1200 },
  { code: '38', name: 'Tissemsilt', fee: 700 },
  { code: '39', name: 'El Oued', fee: 900 },
  { code: '40', name: 'Khenchela', fee: 700 },
  { code: '41', name: 'Souk Ahras', fee: 700 },
  { code: '42', name: 'Tipaza', fee: 500 },
  { code: '43', name: 'Mila', fee: 650 },
  { code: '44', name: 'Aïn Defla', fee: 600 },
  { code: '45', name: 'Naâma', fee: 900 },
  { code: '46', name: 'Aïn Témouchent', fee: 650 },
  { code: '47', name: 'Ghardaïa', fee: 900 },
  { code: '48', name: 'Relizane', fee: 650 },
  { code: '49', name: 'Timimoun', fee: 1100 },
  { code: '50', name: 'Bordj Badji Mokhtar', fee: 1200 },
  { code: '51', name: 'Ouled Djellal', fee: 850 },
  { code: '52', name: 'Béni Abbès', fee: 1050 },
  { code: '53', name: 'In Salah', fee: 1150 },
  { code: '54', name: 'In Guezzam', fee: 1200 },
  { code: '55', name: 'Touggourt', fee: 900 },
  { code: '56', name: 'Djanet', fee: 1200 },
  { code: '57', name: "El M'Ghair", fee: 900 },
  { code: '58', name: 'El Meniaa', fee: 950 },
];

const FAQ_ITEMS = [
  {
    q: 'Comment fonctionne le paiement à la livraison ?',
    a: 'Vous ne payez rien en ligne. Une fois votre commande enregistrée, notre équipe vous contacte par téléphone pour confirmer votre adresse et les frais de livraison exacts. Vous réglez le montant total en espèces directement au livreur lors de la réception du pack.',
  },
  {
    q: 'Quels sont les délais et frais de livraison vers les 58 wilayas ?',
    a: 'La livraison est assurée vers les 58 wilayas d’Algérie. Les frais de livraison sont à la charge du client et varient selon la destination (estimés entre 500 DA et 1 200 DA). Les délais habituels sont de 24 à 72 heures selon la wilaya.',
  },
  {
    q: 'Quel est le contenu exact du PACK TOUCH & CLEAN ?',
    a: 'Chaque pack au prix de 1 990 DA comprend : 2 stylets capacitifs universels (un modèle Aluminium Argent brossé et un modèle Noir Mat), 1 flacon de liquide nettoyant pour écrans, 1 chamoisine de nettoyage et le packaging regroupant l’ensemble.',
  },
  {
    q: 'Les stylets sont-ils compatibles avec mon smartphone ou ma tablette ?',
    a: 'Oui. Il s’agit de stylets capacitifs universels dotés d’un embout souple conducteur. Ils fonctionnent immédiatement par simple contact sur les écrans tactiles capacitifs (smartphones et tablettes), sans Bluetooth, sans application et sans batterie à recharger.',
  },
];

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
    orderInput: OrderInput
  ): Promise<{ ok: true; order: OrderRecord } | { ok: false; error: string }> {
    const orderRecord: OrderRecord = {
      id: this.generateOrderId(),
      createdAt: new Date().toISOString(),
      status: 'pending_confirmation',
      paymentMethod: 'COD',
      ...orderInput,
    };

    try {
      const existingRaw = window.localStorage.getItem(PRODUCT_CONFIG.storageKey);
      const existingOrders = existingRaw ? JSON.parse(existingRaw) : [];
      if (!Array.isArray(existingOrders)) {
        throw new Error('Format de stockage invalide.');
      }
      const updatedOrders = [orderRecord, ...existingOrders];
      window.localStorage.setItem(
        PRODUCT_CONFIG.storageKey,
        JSON.stringify(updatedOrders)
      );

      const verifyRaw = window.localStorage.getItem(PRODUCT_CONFIG.storageKey);
      if (!verifyRaw || !verifyRaw.includes(orderRecord.id)) {
        throw new Error('La sauvegarde locale n’a pas pu être vérifiée.');
      }

      return { ok: true, order: orderRecord };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Impossible d’enregistrer la commande pour le moment.',
      };
    }
  },
};

function formatDZD(amount: number) {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${PRODUCT_CONFIG.currency}`;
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

function HeroStylusStage({ reducedMotion }: { reducedMotion: boolean }) {
  const [stageRef, offset] = useScrollParallax(reducedMotion);
  const translateY = reducedMotion ? 0 : offset * 18;
  const scale = reducedMotion ? 1 : 1.05 - Math.abs(offset) * 0.03;

  return (
    <div ref={stageRef} className="relative w-full max-w-[580px] mx-auto select-none">
      <div className="relative aspect-[4/3] w-full rounded-[28px] bg-[#EFECE6] border border-[#E2DDD4] overflow-hidden shadow-[0_24px_60px_-30px_rgba(17,17,17,0.18)]">
        <img
          src={heroTravertinImg}
          alt="Duo de stylets capacitifs Aluminium Argent brossé et Noir Mat posés sur pierre travertin"
          className="w-full h-full object-cover will-change-transform"
          style={{
            transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
            transition: reducedMotion ? 'none' : 'transform 120ms ease-out',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/15 via-transparent to-transparent" />

        {/* Badges discrets en bas du cadre */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] tracking-wide uppercase text-[#111111] bg-[#F7F6F2]/90 backdrop-blur-sm px-3.5 py-2 rounded-full border border-[#E2DDD4]">
          <span>Duo Argent &amp; Noir Mat</span>
          <span className="text-[#8C6D46] font-semibold">+ Kit Nettoyage Inclus</span>
        </div>
      </div>
    </div>
  );
}

const VIDEO_SCROLL_STEPS = [
  {
    label: '01 — Découverte',
    title: 'Design aluminium équilibré',
    text: 'Prise en main immédiate et corps anodisé léger de 105 mm.',
  },
  {
    label: '02 — Précision',
    title: 'Glisse fluide sur tout écran',
    text: 'Embout conducteur souple, sans batterie ni Bluetooth.',
  },
  {
    label: '03 — Duo complet',
    title: 'Argent brossé & Noir Mat',
    text: 'Deux finitions complémentaires livrées avec le kit de nettoyage.',
  },
];

const TOTAL_SCROLL_FRAMES = 60;

function getFrameUrl(index: number) {
  const num = String(Math.max(1, Math.min(TOTAL_SCROLL_FRAMES, index + 1))).padStart(3, '0');
  return `/frames/frame_${num}.webp`;
}

/**
 * Section Vidéo pilotée au scroll via séquence WebP + Canvas (100% fluide sur iOS, Android et PC).
 */
function ScrollVideoShowcase({ reducedMotion }: { reducedMotion: boolean }) {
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
    VIDEO_SCROLL_STEPS.length - 1,
    Math.floor((uiProgress / 100) * VIDEO_SCROLL_STEPS.length)
  );

  return (
    <section
      id="details"
      ref={containerRef}
      aria-label="Présentation vidéo interactive au scroll"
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
                  aria-label="Animation produit du Pack Touch & Clean pilotée au défilement"
                  className="w-full h-full object-cover block"
                />
              )}

              {/* Indicateur discret en surimpression */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full bg-[#111111]/75 backdrop-blur-sm border border-white/10 text-[11px] uppercase tracking-[0.16em] text-[#E8E5DE]">
                  {reducedMotion ? 'Aperçu vidéo' : 'Scrollez pour animer'}
                </span>
                {reducedMotion ? (
                  <button
                    type="button"
                    onClick={toggleFallbackPlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F6F2] text-[#111111] text-xs font-medium cursor-pointer"
                  >
                    {isPlayingFallback ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Lire
                      </>
                    )}
                  </button>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#111111]/75 backdrop-blur-sm border border-white/10 text-[11px] font-medium text-[#C5A476] tabular-nums">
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
                Expérience interactive
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2 leading-tight">
                Le PACK TOUCH &amp; CLEAN en mouvement.
              </h2>
            </div>

            <div className="space-y-3">
              {VIDEO_SCROLL_STEPS.map((step, idx) => {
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
          className={`rounded-[24px] bg-[#EFECE6] border border-[#E2DDD4] overflow-hidden shadow-[0_18px_45px_-28px_rgba(17,17,17,0.16)] ${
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
  const deliveryFee = selectedWilaya.fee;
  const totalAmount = subtotal + deliveryFee;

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
      errors.fullName = 'Veuillez indiquer votre nom et prénom.';
    }
    const cleanPhone = formData.phone.replace(/[\s.-]/g, '');
    if (!/^0[567]\d{8}$/.test(cleanPhone)) {
      errors.phone =
        'Numéro algérien invalide (ex : 0550 12 34 56, commençant par 05, 06 ou 07).';
    }
    if (!formData.wilayaCode) {
      errors.wilayaCode = 'Veuillez sélectionner votre wilaya.';
    }
    if (!formData.commune.trim() || formData.commune.trim().length < 2) {
      errors.commune = 'Veuillez indiquer votre commune.';
    }
    if (!formData.address.trim() || formData.address.trim().length < 5) {
      errors.address = 'Veuillez préciser votre adresse de livraison.';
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
        phone: formData.phone.replace(/[\s.-]/g, ''),
        wilayaCode: selectedWilaya.code,
        wilayaName: selectedWilaya.name,
        commune: formData.commune.trim(),
        address: formData.address.trim(),
      },
    };

    const result = await OrderService.createOrder(payload);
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a
            href="#top"
            className="text-sm sm:text-base font-semibold tracking-[0.14em] uppercase text-[#111111]"
          >
            TOUCH &amp; CLEAN
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#5A5854]">
            <a href="#details" className="hover:text-[#111111] transition-colors">
              Détails
            </a>
            <a href="#offre" className="hover:text-[#111111] transition-colors">
              Le Pack
            </a>
            <a href="#faq" className="hover:text-[#111111] transition-colors">
              FAQ
            </a>
          </nav>

          <button
            type="button"
            onClick={scrollToOrder}
            className="px-4 py-2 rounded-full bg-[#111111] text-[#F7F6F2] text-xs sm:text-sm font-medium hover:bg-[#2A2927] transition-colors cursor-pointer"
          >
            Commander
          </button>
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
                Pack Touch &amp; Clean
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-[#111111] leading-[1.08]">
                Précision au doigt.
                <br />
                Écran impeccable.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#5A5854] leading-relaxed max-w-lg">
                Deux stylets capacitifs universels (Argent brossé et Noir Mat)
                accompagnés d’un kit de nettoyage complet pour garder vos écrans
                nets au quotidien.
              </p>

              <div className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]">
                  {formatDZD(PRODUCT_CONFIG.unitPrice)}
                </span>
                <span className="text-sm text-[#5A5854]">
                  Paiement à la livraison • 58 wilayas
                </span>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:items-center">
                <button
                  type="button"
                  onClick={scrollToOrder}
                  className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#111111] text-[#F7F6F2] text-sm sm:text-base font-medium hover:bg-[#2A2927] transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  Commander maintenant
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#details"
                  className="w-full sm:w-auto px-6 py-4 rounded-full border border-[#D8D3C9] text-[#111111] text-sm font-medium hover:bg-[#EFECE6] transition-colors text-center"
                >
                  Explorer le pack
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E6E2DA] grid grid-cols-2 gap-4 text-xs sm:text-sm text-[#5A5854]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>Sans paiement en ligne</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>Livraison 58 wilayas</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <HeroStylusStage reducedMotion={reducedMotion} />
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. VIDÉO PILOTÉE AU SCROLL (SCROLL-SCRUBBING)
        ==================================================================== */}
        <ScrollVideoShowcase reducedMotion={reducedMotion} />

        {/* ====================================================================
            4. SCROLL STORYTELLING (NARRATION VISUELLE AVEC PARALLAXE)
        ==================================================================== */}
        <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#FFFFFF]">
          <div className="max-w-6xl mx-auto space-y-20 md:space-y-28">
            <StoryBlock
              reducedMotion={reducedMotion}
              step="01 — Le Duo de Stylets"
              title="Un sur votre bureau. Un toujours avec vous."
              description="Le pack réunit deux stylets capacitifs aux finitions distinctes — Aluminium Argent brossé et Noir Mat. Dotés d’un clip de poche intégré et d’un embout conducteur anti-rayures, ils fonctionnent instantanément sur iPad, iPhone, Android et tout écran tactile sans recharge."
              imageSrc={storyDuoDeskImg}
              imageAlt="Duo de stylets capacitifs Aluminium Argent et Noir Mat posés côte à côte sur pierre travertin"
            />

            <StoryBlock
              reducedMotion={reducedMotion}
              reverse
              step="02 — Routine d’Entretien"
              title="Un écran propre change tout au toucher."
              description="Avant d’écrire ou de naviguer, un geste simple suffit : une pulvérisation du liquide nettoyant suivie d’un passage de la chamoisine retire les traces de doigts et la poussière pour préserver la clarté de votre écran."
              imageSrc={storyCleaningKitImg}
              imageAlt="Flacon de liquide nettoyant et chamoisine douce posés près d'un smartphone sur pierre claire"
            />

            <StoryBlock
              reducedMotion={reducedMotion}
              step="03 — Usage Quotidien"
              title="Navigation fluide, prise de notes et confort."
              description="Que ce soit pour parcourir vos documents, annoter sur tablette ou naviguer avec plus de confort sur smartphone, l’embout souple glisse naturellement tout en limitant les traces sur l’écran."
              imageSrc={storyUsageHandImg}
              imageAlt="Main utilisant le stylet aluminium argent sur tablette avec le stylet noir mat posé à côté"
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
                    L’ensemble complet
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mt-3">
                    {PRODUCT_CONFIG.name}
                  </h2>
                  <p className="text-sm sm:text-base text-[#B8B4AC] mt-4 leading-relaxed">
                    Tout ce qu’il faut pour utiliser et entretenir vos écrans au
                    quotidien, réuni dans un pack cohérent à prix unique.
                  </p>

                  <ul className="mt-7 space-y-3 text-sm text-[#E8E5DE]">
                    {[
                      '2 stylets capacitifs universels (1 Argent brossé + 1 Noir Mat)',
                      '1 flacon de liquide nettoyant pour écrans',
                      '1 chamoisine douce de nettoyage',
                      '1 packaging regroupant l’ensemble des accessoires',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-[#C5A476] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-[#2A2927] lg:pl-10">
                  <div className="text-xs uppercase tracking-[0.16em] text-[#A39F97]">
                    Prix du pack
                  </div>
                  <div className="text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
                    {formatDZD(PRODUCT_CONFIG.unitPrice)}
                  </div>
                  <p className="text-xs text-[#A39F97] mt-2 leading-relaxed">
                    Frais de livraison payés par le client selon la wilaya.
                    Paiement en espèces à la réception.
                  </p>

                  <button
                    type="button"
                    onClick={scrollToOrder}
                    className="mt-7 w-full py-4 px-6 rounded-full bg-[#F7F6F2] text-[#111111] text-sm font-semibold hover:bg-[#EFECE6] transition-colors cursor-pointer"
                  >
                    Commander maintenant
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            6. SECTION COMMANDE (PARCOURS E-COMMERCE ALGÉRIEN COD)
        ==================================================================== */}
        <section
          id="commander"
          ref={orderSectionRef}
          className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#E6E2DA] bg-[#FFFFFF]"
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
                Commande directe • Sans compte
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] mt-2">
                Finaliser votre commande
              </h2>
              <p className="text-sm sm:text-base text-[#5A5854] mt-3">
                Remplissez vos coordonnées ci-dessous. Vous payez uniquement à la
                livraison.
              </p>
            </div>

            {confirmedOrder ? (
              <div className="rounded-[24px] bg-[#F7F6F2] border border-[#D8D3C9] p-6 sm:p-10 text-center">
                <div className="w-12 h-12 rounded-full bg-[#111111] text-[#F7F6F2] flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8C6D46] font-medium">
                  Commande enregistrée
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-2">
                  Merci, {confirmedOrder.customer.fullName}
                </h3>
                <p className="text-sm text-[#5A5854] mt-3 max-w-md mx-auto leading-relaxed">
                  Votre commande{' '}
                  <strong className="text-[#111111]">{confirmedOrder.id}</strong> a
                  bien été enregistrée. Nous vous contacterons par téléphone au{' '}
                  <strong className="text-[#111111]">
                    {confirmedOrder.customer.phone}
                  </strong>{' '}
                  pour confirmer l’expédition.
                </p>

                <div className="mt-7 rounded-2xl bg-[#FFFFFF] border border-[#E6E2DA] p-5 text-left text-sm space-y-2.5 max-w-md mx-auto">
                  <div className="flex justify-between">
                    <span className="text-[#5A5854]">Produit</span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.product} × {confirmedOrder.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5A5854]">Destination</span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.customer.wilayaCode} —{' '}
                      {confirmedOrder.customer.wilayaName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5A5854]">Commune</span>
                    <span className="font-medium text-[#111111]">
                      {confirmedOrder.customer.commune}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-[#E6E2DA] flex justify-between text-base font-semibold">
                    <span>Total estimé à la livraison</span>
                    <span>{formatDZD(confirmedOrder.estimatedTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetForNewOrder}
                  className="mt-7 px-6 py-3 rounded-full border border-[#D8D3C9] text-sm font-medium text-[#111111] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                >
                  Passer une autre commande
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-[24px] bg-[#F7F6F2] border border-[#E6E2DA] p-6 sm:p-10 space-y-6"
              >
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
                      Nom et prénom *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Ex : Amine Benali"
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
                      Téléphone (Algérie) *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0550 00 00 00"
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      className={`w-full px-4 py-3.5 rounded-xl bg-[#FFFFFF] border text-sm text-[#111111] placeholder:text-[#9A968E] focus:outline-none focus:ring-2 focus:ring-[#111111]/15 ${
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="wilaya"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      Wilaya (58 wilayas) *
                    </label>
                    <div className="relative">
                      <select
                        id="wilaya"
                        value={formData.wilayaCode}
                        onChange={(e) =>
                          handleFieldChange('wilayaCode', e.target.value)
                        }
                        className="w-full appearance-none px-4 py-3.5 pr-10 rounded-xl bg-[#FFFFFF] border border-[#DDD8CE] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
                      >
                        {WILAYAS_ALGERIE.map((w) => (
                          <option key={w.code} value={w.code}>
                            {w.code} — {w.name} ({formatDZD(w.fee)})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#5A5854] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="commune"
                      className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                    >
                      Commune *
                    </label>
                    <input
                      id="commune"
                      type="text"
                      placeholder="Ex : Hydra, El Mouradia..."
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

                <div>
                  <label
                    htmlFor="address"
                    className="block text-xs font-medium uppercase tracking-wider text-[#5A5854] mb-2"
                  >
                    Adresse de livraison *
                  </label>
                  <input
                    id="address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Rue, cité, bâtiment ou point de repère"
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

                <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#FFFFFF] border border-[#DDD8CE]">
                  <div>
                    <span className="text-sm font-medium text-[#111111]">
                      Quantité de packs
                    </span>
                    <p className="text-xs text-[#5A5854]">
                      {formatDZD(PRODUCT_CONFIG.unitPrice)} / pack
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Diminuer la quantité"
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
                      aria-label="Augmenter la quantité"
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
                      {PRODUCT_CONFIG.name} × {formData.quantity}
                    </span>
                    <span className="text-[#111111] font-medium">
                      {formatDZD(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A5854]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8C6D46]" />
                      Livraison ({selectedWilaya.name})
                    </span>
                    <span className="text-[#111111] font-medium">
                      {formatDZD(deliveryFee)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7A7770]">
                    * Tarif de livraison estimatif, confirmé lors de l’appel de
                    validation.
                  </p>
                  <div className="pt-3 border-t border-[#E6E2DA] flex justify-between items-baseline">
                    <span className="font-semibold text-[#111111]">
                      Total à payer à la livraison
                    </span>
                    <span className="text-xl font-semibold text-[#111111]">
                      {formatDZD(totalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-full bg-[#111111] text-[#F7F6F2] text-sm sm:text-base font-medium hover:bg-[#2A2927] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSubmitting
                    ? 'Enregistrement en cours...'
                    : 'Commander et payer à la livraison'}
                </button>
              </form>
            )}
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
                Questions fréquentes
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111] mt-2">
                L’essentiel à savoir.
              </h2>
            </div>

            <div className="divide-y divide-[#E2DDD4] border-y border-[#E2DDD4]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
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
                      <p className="mt-3 text-sm text-[#5A5854] leading-relaxed pr-6">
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
            <div className="text-sm font-semibold tracking-[0.14em] uppercase text-[#111111]">
              TOUCH &amp; CLEAN
            </div>
            <p className="text-xs text-[#5A5854] mt-2">
              Livraison disponible sur les 58 wilayas d’Algérie • Paiement à la
              livraison.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#5A5854]">
            <a
              href={PRODUCT_CONFIG.contact.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#8C6D46]" />
              {PRODUCT_CONFIG.contact.phoneDisplay}
            </a>
            <a
              href={PRODUCT_CONFIG.contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#8C6D46]" />
              WhatsApp
            </a>
            <a
              href={PRODUCT_CONFIG.contact.instagramHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#111111] transition-colors"
            >
              <Instagram className="w-4 h-4 text-[#8C6D46]" />
              {PRODUCT_CONFIG.contact.instagramHandle}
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
                Animations réduites : Activé
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Réduire les animations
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
                Pack complet
              </div>
              <div className="text-base font-semibold text-[#111111]">
                {formatDZD(PRODUCT_CONFIG.unitPrice)}
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToOrder}
              className="px-6 py-3 rounded-full bg-[#111111] text-[#F7F6F2] text-sm font-medium active:scale-[0.98] transition-transform cursor-pointer"
            >
              Commander
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
