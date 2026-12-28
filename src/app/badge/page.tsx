"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Download,
  Share2,
  Shield,
  Trash2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { EVENT_INFO } from "@/data/mock-data";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const MAX_PHOTO_DIMENSION = 1400;

type BadgeBackgroundId = "color" | "bw";

const BADGE_BACKGROUNDS: Record<
  BadgeBackgroundId,
  { id: BadgeBackgroundId; label: string; imagePath: string }
> = {
  color: {
    id: "color",
    label: "Fond Cosmogonie Couleur",
    imagePath: `${BASE_PATH}/images/hero-cosmogonie-couleur.jpg`,
  },
  bw: {
    id: "bw",
    label: "Fond Cosmogonie Monochrome",
    imagePath: `${BASE_PATH}/images/hero-cosmogonie-nb.jpg`,
  },
};

function isCrossOriginUrl(src: string): boolean {
  if (src.startsWith("data:") || src.startsWith("blob:") || src.startsWith("/")) {
    return false;
  }
  if (typeof window === "undefined") return false;
  try {
    return new URL(src, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    // Ne jamais forcer crossOrigin="anonymous" sur data:/blob:/même-origine :
    // Safari iOS et plusieurs WebViews (WhatsApp, Android) rejettent le chargement.
    if (isCrossOriginUrl(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = async () => {
      if (typeof img.decode === "function") {
        try {
          await img.decode();
        } catch {
          // Certains navigateurs rejettent decode() alors que naturalWidth est déjà valide
        }
      }
      if ((img.naturalWidth || img.width) > 0 && (img.naturalHeight || img.height) > 0) {
        resolve(img);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.startsWith("data:")) {
        resolve(reader.result);
      } else {
        reject(new Error("Lecture du fichier impossible."));
      }
    };
    reader.onerror = () => reject(new Error("Erreur de lecture du fichier."));
    reader.readAsDataURL(file);
  });
}

/**
 * Normalise une photo importée en Data URL persistante (max 1400 px) :
 * - élimine la dépendance fragile aux URLs blob: (souvent bloquées/révoquées dans WhatsApp/WebViews)
 * - applique l'orientation EXIF et évite les dépassements mémoire canvas des photos 12-50 MP
 * - détecte immédiatement les formats illisibles (ex. HEIC non supporté)
 */
async function normalizeUploadedPhoto(file: File): Promise<string> {
  let sourceWidth = 0;
  let sourceHeight = 0;
  let drawSource: CanvasImageSource | null = null;
  let bitmapToClose: ImageBitmap | null = null;

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      if (bitmap.width > 0 && bitmap.height > 0) {
        sourceWidth = bitmap.width;
        sourceHeight = bitmap.height;
        drawSource = bitmap;
        bitmapToClose = bitmap;
      } else {
        bitmap.close();
      }
    } catch {
      // Fallback FileReader + Image ci-dessous si createImageBitmap échoue sur ce format
    }
  }

  try {
    if (!drawSource) {
      const rawDataUrl = await readFileAsDataUrl(file);
      const img = await loadImage(rawDataUrl);
      if (!img) {
        throw new Error(
          "Impossible de lire cette photo (format non pris en charge, ex. HEIC). Choisissez une image JPG ou PNG."
        );
      }
      sourceWidth = img.naturalWidth || img.width;
      sourceHeight = img.naturalHeight || img.height;
      drawSource = img;
    }

    const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(sourceWidth, sourceHeight));
    const targetW = Math.max(1, Math.round(sourceWidth * scale));
    const targetH = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Votre navigateur ne permet pas de préparer cette image.");
    }
    ctx.drawImage(drawSource, 0, 0, targetW, targetH);

    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
    return canvas.toDataURL(outputType, 0.92);
  } finally {
    bitmapToClose?.close();
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusY = 0.25
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (imgW <= 0 || imgH <= 0 || dw <= 0 || dh <= 0) return;

  const scale = Math.max(dw / imgW, dh / imgH);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = Math.max(0, (imgW - sw) / 2);
  const sy = Math.max(0, Math.min(imgH - sh, (imgH - sh) * focusY));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== "function") {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export default function BadgePage() {
  const [participantName, setParticipantName] = useState("Nadia Agossou");
  const [roleTag, setRoleTag] = useState<
    "Invité(e)" | "Créateur / Modèle" | "Filière MM-V"
  >("Invité(e)");
  const [selectedBg, setSelectedBg] = useState<BadgeBackgroundId>("color");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [badgeError, setBadgeError] = useState<string | null>(null);
  const [generatedBadgeUrl, setGeneratedBadgeUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const downloadBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (downloadBlobUrlRef.current) {
        URL.revokeObjectURL(downloadBlobUrlRef.current);
      }
    };
  }, []);

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Réinitialiser la valeur pour permettre de reprendre la même photo ou un nouveau cliché
    event.target.value = "";
    if (!file) return;

    setPhotoLoading(true);
    setPhotoError(null);
    setBadgeError(null);
    setGeneratedBadgeUrl(null);

    try {
      const normalizedUrl = await normalizeUploadedPhoto(file);
      setPhotoDataUrl(normalizedUrl);
      setPhotoName(file.name);
    } catch (err) {
      setPhotoDataUrl(null);
      setPhotoName(null);
      setPhotoError(
        err instanceof Error
          ? err.message
          : "Impossible d’importer cette photo. Essayez un fichier JPG ou PNG."
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const clearPhoto = () => {
    setPhotoDataUrl(null);
    setPhotoName(null);
    setPhotoError(null);
    setBadgeError(null);
    setGeneratedBadgeUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const renderBadgeCanvas = async (): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1125;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Contexte graphique indisponible dans ce navigateur.");
    }

    ctx.fillStyle = "#090807";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const bgImg = await loadImage(BADGE_BACKGROUNDS[selectedBg].imagePath);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, 0, 0, canvas.width, canvas.height, 0.2);
    }

    // Voile éditorial pour garantir la lisibilité du texte sur l'image de fond
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "rgba(9, 8, 7, 0.84)");
    grad.addColorStop(0.5, "rgba(9, 8, 7, 0.68)");
    grad.addColorStop(1, "rgba(9, 8, 7, 0.94)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#d8b77e";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = "#d8b77e";
    ctx.font = "700 24px sans-serif";
    ctx.fillText("ENSET FASHION DAYS · TOME 1", 76, 108);

    ctx.fillStyle = "#f7f2ea";
    ctx.font = "italic 600 48px Georgia, serif";
    ctx.fillText("COSMOGONIE NOIR", 76, 172);

    ctx.fillStyle = "#c9beb0";
    ctx.font = "400 22px sans-serif";
    ctx.fillText("« L’Afrique n’est pas un costume »", 76, 214);

    if (photoDataUrl) {
      const userImg = await loadImage(photoDataUrl);
      if (!userImg) {
        throw new Error(
          "Votre photo n’a pas pu être intégrée au badge. Veuillez réimporter une photo JPG ou PNG."
        );
      }

      const px = 76;
      const py = 258;
      const pw = canvas.width - 152;
      const ph = 410;

      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      drawCoverImage(ctx, userImg, px, py, pw, ph, 0.22);
      ctx.restore();

      ctx.strokeStyle = "#d8b77e";
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, pw, ph);
    }

    const cardY = photoDataUrl ? 702 : 340;
    const cardH = photoDataUrl ? 250 : 340;
    ctx.fillStyle = "rgba(234, 224, 210, 0.95)";
    ctx.fillRect(76, cardY, canvas.width - 152, cardH);

    ctx.fillStyle = "#1a4a36";
    ctx.fillRect(108, cardY + 32, 176, 44);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px sans-serif";
    ctx.fillText("J’Y SERAI !", 128, cardY + 62);

    ctx.fillStyle = "#14110f";
    ctx.font = "700 44px Georgia, serif";
    ctx.fillText(
      (participantName.trim() || "Participant").slice(0, 24),
      108,
      cardY + 138
    );

    ctx.fillStyle = "#723e20";
    ctx.font = "700 24px sans-serif";
    ctx.fillText(roleTag, 108, cardY + 190);

    ctx.fillStyle = "#f7f2ea";
    ctx.font = "700 28px sans-serif";
    ctx.fillText("26 & 27 février 2027 · Lokossa", 76, 1020);

    ctx.fillStyle = "#c9beb0";
    ctx.font = "400 22px sans-serif";
    ctx.fillText(
      "Filière MM-V · ENSET Lokossa · Lieu à confirmer",
      76,
      1060
    );

    return canvas;
  };

  const handleDownloadBadge = async () => {
    if (downloading || photoLoading) return;
    setDownloading(true);
    setBadgeError(null);
    try {
      const canvas = await renderBadgeCanvas();
      const pngDataUrl = canvas.toDataURL("image/png");
      setGeneratedBadgeUrl(pngDataUrl);

      const pngBlob = await canvasToPngBlob(canvas);
      if (downloadBlobUrlRef.current) {
        URL.revokeObjectURL(downloadBlobUrlRef.current);
        downloadBlobUrlRef.current = null;
      }
      const downloadUrl = pngBlob ? URL.createObjectURL(pngBlob) : pngDataUrl;
      if (pngBlob) {
        downloadBlobUrlRef.current = downloadUrl;
      }

      const link = document.createElement("a");
      link.download = "badge-enset-fashion-days-tome1.png";
      link.href = downloadUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setBadgeError(
        err instanceof Error
          ? err.message
          : "La génération du badge a échoué. Réessayez avec une image JPG ou PNG."
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleShareBadge = async () => {
    if (!generatedBadgeUrl || typeof navigator === "undefined" || !navigator.share) {
      return;
    }
    try {
      const res = await fetch(generatedBadgeUrl);
      const blob = await res.blob();
      const file = new File([blob], "badge-enset-fashion-days-tome1.png", {
        type: "image/png",
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "J’y serai ! — ENSET Fashion Days Tome 1",
          text: "Je participe à ENSET Fashion Days Tome 1 — Cosmogonie Noir les 26 et 27 février 2027 à Lokossa.",
          files: [file],
        });
      }
    } catch {
      // L'utilisateur a annulé le partage natif ou le navigateur le bloque
    }
  };

  const activeBg = BADGE_BACKGROUNDS[selectedBg];

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        data-surface="light"
        className="flex-1 py-10 sm:py-16"
        style={{
          backgroundColor: "var(--bg-greige)",
          color: "var(--ink-dark)",
        }}
      >
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <Link
            href="/#billetterie"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à la billetterie</span>
          </Link>

          <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
            <div
              className="rounded-sm border p-5 sm:p-6"
              style={{
                backgroundColor: "var(--bg-ivory)",
                borderColor: "var(--line-light)",
              }}
            >
              <h1 className="font-display text-2xl sm:text-4xl font-semibold">
                Créer mon badge « J’y serai »
              </h1>
              <p
                className="mt-2 text-sm sm:text-base"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Choisissez l’un des deux fonds officiels, ajoutez votre photo et téléchargez votre visuel prêt pour WhatsApp.
              </p>

              <div className="mt-6 space-y-5">
                {/* Choix des 2 fonds envoyés */}
                <div>
                  <p className="text-sm font-semibold">1. Choisir le fond du badge</p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(Object.values(BADGE_BACKGROUNDS) as Array<
                      (typeof BADGE_BACKGROUNDS)["color"]
                    >).map((bg) => {
                      const active = selectedBg === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => {
                            setSelectedBg(bg.id);
                            setGeneratedBadgeUrl(null);
                          }}
                          aria-pressed={active}
                          className="tap-target flex items-center gap-2.5 rounded-sm border p-2 text-left transition-colors"
                          style={{
                            backgroundColor: active
                              ? "var(--ink-dark)"
                              : "var(--bg-white)",
                            color: active
                              ? "var(--accent-gold-sand)"
                              : "var(--ink-dark)",
                            borderColor: active
                              ? "var(--ink-dark)"
                              : "var(--line-light)",
                          }}
                        >
                          <img
                            src={bg.imagePath}
                            alt=""
                            className="h-12 w-10 rounded-sm object-cover shrink-0 border"
                            style={{ borderColor: "var(--line-gold)" }}
                          />
                          <span className="text-xs sm:text-sm font-semibold leading-snug">
                            {bg.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ajout de photo du participant */}
                <div>
                  <label
                    htmlFor="badge-photo-input"
                    className="block text-sm font-semibold"
                  >
                    2. Ajouter votre photo (optionnel)
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <input
                      ref={fileInputRef}
                      id="badge-photo-input"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                    <label
                      htmlFor="badge-photo-input"
                      className="tap-target btn-secondary-light inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-sm"
                    >
                      <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {photoLoading
                          ? "Chargement de la photo…"
                          : photoDataUrl
                            ? "Changer ma photo"
                            : "Importer ma photo"}
                      </span>
                    </label>

                    {photoDataUrl && (
                      <button
                        type="button"
                        onClick={clearPhoto}
                        className="tap-target inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold"
                        style={{
                          borderColor: "var(--line-light)",
                          backgroundColor: "var(--bg-white)",
                          color: "var(--ink-dark-muted)",
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Retirer</span>
                      </button>
                    )}
                  </div>

                  {photoDataUrl && (
                    <div
                      className="mt-2.5 flex items-center gap-3 rounded-sm border p-2.5"
                      style={{
                        backgroundColor: "var(--bg-white)",
                        borderColor: "var(--line-light)",
                      }}
                    >
                      <img
                        src={photoDataUrl}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-sm object-cover object-top border"
                        style={{ borderColor: "var(--accent-gold-sand)" }}
                      />
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="flex items-center gap-1.5 font-semibold text-[#1a4a36]">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Photo prête sur le badge</span>
                        </p>
                        {photoName && (
                          <p
                            className="mt-0.5 truncate"
                            style={{ color: "var(--ink-dark-muted)" }}
                          >
                            {photoName}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {photoError && (
                    <div
                      role="alert"
                      className="mt-2.5 flex items-start gap-2 rounded-sm border p-3 text-xs sm:text-sm"
                      style={{
                        backgroundColor: "rgba(180, 35, 24, 0.08)",
                        borderColor: "rgba(180, 35, 24, 0.35)",
                        color: "#8f1d14",
                      }}
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{photoError}</span>
                    </div>
                  )}
                </div>

                {/* Nom affiché */}
                <div>
                  <label
                    htmlFor="badge-name"
                    className="block text-sm font-semibold"
                  >
                    3. Nom affiché sur le badge
                  </label>
                  <input
                    id="badge-name"
                    type="text"
                    value={participantName}
                    onChange={(e) => {
                      setParticipantName(e.target.value);
                      setGeneratedBadgeUrl(null);
                    }}
                    maxLength={32}
                    className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>

                {/* Mention */}
                <div>
                  <p className="text-sm font-semibold">4. Mention</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      ["Invité(e)", "Créateur / Modèle", "Filière MM-V"] as const
                    ).map((tag) => {
                      const active = roleTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setRoleTag(tag);
                            setGeneratedBadgeUrl(null);
                          }}
                          aria-pressed={active}
                          className="tap-target rounded-sm border px-3.5 py-2 text-sm font-medium"
                          style={{
                            backgroundColor: active
                              ? "var(--accent-forest)"
                              : "var(--bg-white)",
                            color: active
                              ? "var(--bg-white)"
                              : "var(--ink-dark)",
                            borderColor: active
                              ? "var(--accent-forest)"
                              : "var(--line-light)",
                          }}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="flex items-start gap-2 rounded-sm border p-3.5 text-xs sm:text-sm"
                  style={{
                    backgroundColor: "var(--bg-white)",
                    borderColor: "var(--line-light)",
                    color: "var(--ink-dark-muted)",
                  }}
                >
                  <Shield className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Votre photo reste uniquement dans votre navigateur pour générer l’image. Aucun QR Code privé n’apparaît sur ce badge.
                  </span>
                </div>

                {badgeError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-sm border p-3 text-xs sm:text-sm"
                    style={{
                      backgroundColor: "rgba(180, 35, 24, 0.08)",
                      borderColor: "rgba(180, 35, 24, 0.35)",
                      color: "#8f1d14",
                    }}
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{badgeError}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownloadBadge}
                  disabled={downloading || photoLoading}
                  className="btn-primary-light inline-flex w-full items-center justify-center gap-2 rounded-sm px-5 py-3 text-base disabled:opacity-60"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {downloading
                      ? "Création du badge…"
                      : photoLoading
                        ? "Préparation de la photo…"
                        : "Télécharger mon badge (PNG)"}
                  </span>
                </button>

                {generatedBadgeUrl && (
                  <div
                    className="space-y-3 rounded-sm border p-3.5"
                    style={{
                      backgroundColor: "var(--bg-white)",
                      borderColor: "var(--line-light)",
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-[#1a4a36]">
                        Badge généré !
                      </p>
                      {typeof navigator !== "undefined" &&
                        typeof navigator.share === "function" && (
                          <button
                            type="button"
                            onClick={handleShareBadge}
                            className="tap-target btn-secondary-light inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold"
                          >
                            <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Partager</span>
                          </button>
                        )}
                    </div>
                    <p
                      className="text-xs"
                      style={{ color: "var(--ink-dark-muted)" }}
                    >
                      Si le téléchargement automatique ne se lance pas (ex. dans WhatsApp ou sur iPhone), maintenez le doigt sur l’image ci-dessous pour l’enregistrer.
                    </p>
                    <img
                      src={generatedBadgeUrl}
                      alt="Badge final prêt à enregistrer"
                      className="mx-auto w-full max-w-[260px] rounded-sm border"
                      style={{ borderColor: "var(--accent-gold-sand)" }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Aperçu visuel en direct avec fond choisi et photo importée */}
            <div
              data-surface="dark"
              className="relative mx-auto w-full max-w-sm overflow-hidden rounded-sm border p-6 sm:p-7 lg:sticky lg:top-24"
              style={{
                backgroundColor: "var(--bg-obsidian)",
                borderColor: "var(--accent-gold-sand)",
                color: "var(--ink-light)",
              }}
              aria-label="Aperçu du badge de partage"
            >
              <img
                src={activeBg.imagePath}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,8,7,0.82) 0%, rgba(9,8,7,0.58) 50%, rgba(9,8,7,0.92) 100%)",
                }}
              />

              <div className="relative z-10">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-gold-sand)" }}
                >
                  {EVENT_INFO.title} · {EVENT_INFO.edition}
                </p>
                <p className="mt-1 font-display text-2xl italic font-semibold">
                  {EVENT_INFO.theme}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--ink-light-muted)" }}
                >
                  {EVENT_INFO.slogan}
                </p>

                {photoDataUrl && (
                  <div
                    className="mt-4 aspect-[4/3] w-full overflow-hidden rounded-sm border"
                    style={{ borderColor: "var(--accent-gold-sand)" }}
                  >
                    <img
                      src={photoDataUrl}
                      alt={`Photo de ${participantName.trim() || "participant"}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}

                <div
                  className="my-5 rounded-sm p-4 sm:p-5"
                  style={{
                    backgroundColor: "rgba(234, 224, 210, 0.94)",
                    color: "var(--ink-dark)",
                  }}
                >
                  <span
                    className="inline-block rounded-sm px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--accent-forest)",
                      color: "var(--bg-white)",
                    }}
                  >
                    J’y serai !
                  </span>
                  <p className="mt-2.5 font-display text-2xl sm:text-3xl font-semibold break-words">
                    {participantName.trim() || "Participant"}
                  </p>
                  <p
                    className="mt-1 text-sm font-semibold"
                    style={{ color: "var(--accent-earth)" }}
                  >
                    {roleTag}
                  </p>
                </div>

                <p className="text-sm font-semibold tabular-nums">
                  {EVENT_INFO.datesShort}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-light-muted)" }}
                >
                  Filière MM-V · ENSET Lokossa · Lieu à confirmer
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
