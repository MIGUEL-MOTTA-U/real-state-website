/**
 * Helper para resolver URLs de assets públicos almacenados en Cloudflare R2 u otras fuentes.
 */
export const DEFAULT_HERO_R2_KEY = "site/daniel-barnes-RKdLlTyjm5g-unsplash.jpg";

export function getR2AssetUrl(key: string, fallbackUrl?: string): string {
  const publicDomain = (import.meta.env?.VITE_R2_PUBLIC_URL as string | undefined)?.trim();
  if (publicDomain) {
    return `${publicDomain.replace(/\/$/, "")}/${key.replace(/^\//, "")}`;
  }
  // Si no se ha configurado VITE_R2_PUBLIC_URL, se utiliza la URL por defecto en R2 o el fallback
  return (
    fallbackUrl ||
    `https://pub-rs-aura-storage.r2.dev/${key.replace(/^\//, "")}`
  );
}

export const DEFAULT_HERO_IMAGE_URL = getR2AssetUrl(
  DEFAULT_HERO_R2_KEY,
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&h=900&fit=crop&auto=format"
);
