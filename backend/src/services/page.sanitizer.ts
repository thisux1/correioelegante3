import { AppError } from '../utils/AppError';
import {
  MAX_PAGE_BYTES,
  MAX_TEXT_CHARS,
  type SupportedBlockType,
} from './page.constants';
import {
  migratePage,
  normalizeThemeId,
  type PersistedBlock,
  type PersistedPageContent,
} from './page.migration';

type UnknownRecord = Record<string, unknown>;
type GalleryItem = { src: string; assetId?: string };

const BLOCKED_PROTOCOLS = new Set(['javascript:', 'data:', 'file:']);
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
const MAX_GALLERY_ITEMS = 10;

function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_TEXT_CHARS);
}

function ensureSafeUrl(raw: string, fieldLabel: string): string {
  const value = raw.trim();
  if (!value) {
    return '';
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new AppError(`${fieldLabel} invalida`, 400, 'INVALID_MEDIA_URL');
  }

  const protocol = parsed.protocol.toLowerCase();
  if (BLOCKED_PROTOCOLS.has(protocol)) {
    throw new AppError(`${fieldLabel} usa protocolo bloqueado`, 400, 'INVALID_MEDIA_URL');
  }

  if (!isAllowedProtocol(protocol)) {
    throw new AppError(`${fieldLabel} deve usar URL segura`, 400, 'INVALID_MEDIA_URL');
  }

  return parsed.toString();
}

function isAllowedProtocol(protocol: string): boolean {
  const canUseHttpInDev = process.env.NODE_ENV !== 'production';
  const allowedProtocols = canUseHttpInDev
    ? new Set(['https:', 'http:'])
    : new Set(['https:']);

  return allowedProtocols.has(protocol);
}

function toOptionalObjectId(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  if (!OBJECT_ID_PATTERN.test(normalized)) {
    return undefined;
  }

  return normalized;
}

const CSS_COLOR_PATTERN = /^(#[0-9a-fA-F]{3,8}|(rgb|hsl)a?\([^)]{1,60}\))$/;

function optionalShortText(value: unknown, max = 80): string | undefined {
  if (typeof value !== 'string') return undefined;
  const sanitized = sanitizeText(value).slice(0, max);
  return sanitized || undefined;
}

function optionalCssColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, 80);
  return CSS_COLOR_PATTERN.test(trimmed) ? trimmed : undefined;
}

function tryNormalizeGalleryUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const value = raw.trim();
  if (!value) {
    return null;
  }

  const protocolMatch = value.match(/^([a-zA-Z][a-zA-Z\d+\-.]*:)/);
  if (protocolMatch) {
    const protocol = protocolMatch[1].toLowerCase();
    if (BLOCKED_PROTOCOLS.has(protocol)) {
      throw new AppError('URL da galeria usa protocolo bloqueado', 400, 'INVALID_MEDIA_URL');
    }
    if (!isAllowedProtocol(protocol)) {
      throw new AppError('URL da galeria deve usar URL segura', 400, 'INVALID_MEDIA_URL');
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }

  const protocol = parsed.protocol.toLowerCase();
  if (BLOCKED_PROTOCOLS.has(protocol)) {
    throw new AppError('URL da galeria usa protocolo bloqueado', 400, 'INVALID_MEDIA_URL');
  }
  if (!isAllowedProtocol(protocol)) {
    throw new AppError('URL da galeria deve usar URL segura', 400, 'INVALID_MEDIA_URL');
  }

  return parsed.toString();
}

function dedupeGalleryItems(items: GalleryItem[]): GalleryItem[] {
  const seen = new Set<string>();
  const deduped: GalleryItem[] = [];

  for (const item of items) {
    if (seen.has(item.src)) {
      continue;
    }

    seen.add(item.src);
    deduped.push(item);

    if (deduped.length >= MAX_GALLERY_ITEMS) {
      break;
    }
  }

  return deduped;
}

function sanitizeGalleryItems(props: UnknownRecord): GalleryItem[] {
  const itemCandidates = Array.isArray(props.items)
    ? props.items
      .reduce<GalleryItem[]>((accumulator, item) => {
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
          return accumulator;
        }

        const itemRecord = item as UnknownRecord;
        const src = tryNormalizeGalleryUrl(itemRecord.src);
        if (!src) {
          return accumulator;
        }

        accumulator.push({
          src,
          assetId: toOptionalObjectId(itemRecord.assetId),
        });
        return accumulator;
      }, [])
    : [];

  if (itemCandidates.length > 0) {
    return dedupeGalleryItems(itemCandidates);
  }

  const legacyCandidates = Array.isArray(props.images)
    ? props.images
      .reduce<GalleryItem[]>((accumulator, item) => {
        const src = tryNormalizeGalleryUrl(item);
        if (!src) {
          return accumulator;
        }

        accumulator.push({ src });
        return accumulator;
      }, [])
    : [];

  return dedupeGalleryItems(legacyCandidates);
}

function sanitizePropsByType(type: SupportedBlockType, props: UnknownRecord): UnknownRecord {
  switch (type) {
    case 'text': {
      const alignValue = props.align;
      const align = alignValue === 'center' || alignValue === 'right' ? alignValue : 'left';
      return {
        text: sanitizeText(typeof props.text === 'string' ? props.text : ''),
        align,
      };
    }
    case 'image': {
      const src = typeof props.src === 'string'
        ? ensureSafeUrl(props.src, 'URL da imagem')
        : '';
      const assetId = typeof props.assetId === 'string' && /^[a-f\d]{24}$/i.test(props.assetId)
        ? props.assetId
        : undefined;
      const alt = typeof props.alt === 'string' ? sanitizeText(props.alt) : undefined;
      return {
        assetId,
        src,
        alt,
      };
    }
    case 'timer': {
      const label = typeof props.label === 'string' ? sanitizeText(props.label) : undefined;
      return {
        targetDate: typeof props.targetDate === 'string' ? props.targetDate : '',
        label,
      };
    }
    case 'gallery': {
      const items = sanitizeGalleryItems(props);
      return {
        images: items.map((item) => item.src),
        items,
        transition: props.transition === 'slide' ? 'slide' : 'fade',
      };
    }
    case 'music': {
      const src = typeof props.src === 'string'
        ? ensureSafeUrl(props.src, 'URL da musica')
        : '';
      const assetId = typeof props.assetId === 'string' && /^[a-f\d]{24}$/i.test(props.assetId)
        ? props.assetId
        : undefined;
      const coverSrc = typeof props.coverSrc === 'string'
        ? ensureSafeUrl(props.coverSrc, 'URL da capa')
        : '';
      const coverAssetId = typeof props.coverAssetId === 'string' && /^[a-f\d]{24}$/i.test(props.coverAssetId)
        ? props.coverAssetId
        : undefined;
      const tracks = Array.isArray(props.tracks)
        ? props.tracks
          .reduce<Array<{
            src: string;
            assetId?: string;
            title?: string;
            artist?: string;
            coverSrc?: string;
            coverAssetId?: string;
            syncedLyrics?: string;
            plainLyrics?: string;
          }>>((accumulator, item) => {
            if (typeof item !== 'object' || item === null || Array.isArray(item)) {
              return accumulator;
            }

            const track = item as UnknownRecord;
            if (typeof track.src !== 'string') {
              return accumulator;
            }

            accumulator.push({
              src: ensureSafeUrl(track.src, 'URL da musica'),
              assetId: typeof track.assetId === 'string' && /^[a-f\d]{24}$/i.test(track.assetId)
                ? track.assetId
                : undefined,
              title: typeof track.title === 'string' ? sanitizeText(track.title) : undefined,
              artist: typeof track.artist === 'string' ? sanitizeText(track.artist) : undefined,
              coverSrc: typeof track.coverSrc === 'string' ? ensureSafeUrl(track.coverSrc, 'URL da capa') : undefined,
              coverAssetId: typeof track.coverAssetId === 'string' && /^[a-f\d]{24}$/i.test(track.coverAssetId)
                ? track.coverAssetId
                : undefined,
              syncedLyrics: typeof track.syncedLyrics === 'string' ? track.syncedLyrics.slice(0, 50000) : undefined,
              plainLyrics: typeof track.plainLyrics === 'string' ? track.plainLyrics.slice(0, 50000) : undefined,
            });

            return accumulator;
          }, [])
          .slice(0, 30)
        : [];
      const title = typeof props.title === 'string' ? sanitizeText(props.title) : undefined;
      const artist = typeof props.artist === 'string' ? sanitizeText(props.artist) : undefined;
      const playerStyle = props.playerStyle === 'vinyl' ? 'vinyl' : 'minimal';
      const syncedLyrics = typeof props.syncedLyrics === 'string' ? props.syncedLyrics.slice(0, 50000) : undefined;
      const plainLyrics = typeof props.plainLyrics === 'string' ? props.plainLyrics.slice(0, 50000) : undefined;
      const showLyrics = typeof props.showLyrics === 'boolean' ? props.showLyrics : true;
      return {
        assetId,
        src,
        coverSrc,
        coverAssetId,
        tracks,
        title,
        artist,
        playerStyle,
        syncedLyrics,
        plainLyrics,
        showLyrics,
      };
    }
    case 'video': {
      const src = typeof props.src === 'string'
        ? ensureSafeUrl(props.src, 'URL do video')
        : '';
      const assetId = typeof props.assetId === 'string' && /^[a-f\d]{24}$/i.test(props.assetId)
        ? props.assetId
        : undefined;
      return {
        assetId,
        src,
      };
    }
    case 'bouquet': {
      const validSpecies = new Set(['rosa', 'girassol', 'tulipa', 'margarida', 'cravo', 'lavanda']);
      const flowers = (Array.isArray(props.flowers) ? props.flowers : [])
        .reduce<Array<{ species: string; color?: string }>>((accumulator, item) => {
          if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            return accumulator;
          }
          const record = item as UnknownRecord;
          const species = typeof record.species === 'string' ? record.species : '';
          if (!validSpecies.has(species)) {
            return accumulator;
          }
          const color = optionalCssColor(record.color);
          accumulator.push(color ? { species, color } : { species });
          return accumulator;
        }, [])
        .slice(0, 24);
      return {
        seed:
          typeof props.seed === 'number' && Number.isFinite(props.seed)
            ? Math.trunc(props.seed)
            : 1,
        flowers,
        wrap: props.wrap === 'juta' || props.wrap === 'celofane' ? props.wrap : 'papel',
        ribbonColor: optionalCssColor(props.ribbonColor),
        message: optionalShortText(props.message, 400),
        style: props.style === 'svg' ? 'svg' : 'pixel',
      };
    }
    default:
      return { ...props };
  }
}

function sanitizeBlock(block: PersistedBlock): PersistedBlock {
  return {
    ...block,
    props: sanitizePropsByType(block.type, block.props),
  };
}

export function sanitizePageContent(input: unknown): PersistedPageContent {
  const migrated = migratePage(input);
  const sanitized: PersistedPageContent = {
    ...migrated,
    blocks: migrated.blocks.map(sanitizeBlock),
    theme: normalizeThemeId(migrated.theme),
  };

  const bytes = Buffer.byteLength(JSON.stringify(sanitized), 'utf8');
  if (bytes > MAX_PAGE_BYTES) {
    throw new AppError(`Pagina excede o limite de ${MAX_PAGE_BYTES} bytes`, 400, 'PAGE_TOO_LARGE');
  }

  return sanitized;
}
