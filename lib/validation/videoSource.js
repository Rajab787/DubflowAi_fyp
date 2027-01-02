// Frontend-only URL and video file validation utilities.
// NOTE: Validating a URL on the frontend checks syntax and domain only.
// It does NOT verify whether a third-party platform allows video extraction or download.

export const SUPPORTED_PLATFORMS = [
  {
    id: 'youtube',
    label: 'YouTube',
    domains: ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'],
  },
  {
    id: 'instagram',
    label: 'Instagram',
    domains: ['instagram.com'],
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  },
  {
    id: 'vimeo',
    label: 'Vimeo',
    domains: ['vimeo.com', 'player.vimeo.com'],
  },
  {
    id: 'direct',
    label: 'Direct Video',
    domains: [],
  },
];

export const ACCEPTED_VIDEO_EXTENSIONS = ['.mp4', '.mov', '.mkv', '.webm'];
export const ACCEPTED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-matroska',
  'video/webm',
];
export const MAX_DEMO_FILE_SIZE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB validation limit

const DIRECT_VIDEO_PATH_REGEX = /\.(mp4|mov|mkv|webm)(\?.*|#.*)?$/i;

function matchesDomain(hostname, domain) {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, '');
  const cleanDomain = domain.toLowerCase().replace(/^www\./, '');
  return cleanHost === cleanDomain || cleanHost.endsWith(`.${cleanDomain}`);
}

function extractYouTubeId(parsed) {
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    return parsed.pathname.split('/').filter(Boolean)[0] || null;
  }
  if (parsed.searchParams.has('v')) {
    return parsed.searchParams.get('v');
  }
  const shortsMatch = parsed.pathname.match(/\/(?:shorts|embed|live)\/([^/?#]+)/i);
  return shortsMatch ? shortsMatch[1] : null;
}

function buildFriendlyTitle(platformId, parsed, videoId) {
  if (platformId === 'youtube' && videoId) {
    return `YouTube Video (${videoId.slice(0, 8)})`;
  }
  if (platformId === 'instagram') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parts[0] === 'reel' ? 'Instagram Reel' : 'Instagram Video';
  }
  if (platformId === 'tiktok') {
    return 'TikTok Video';
  }
  if (platformId === 'vimeo') {
    const id = parsed.pathname.split('/').filter(Boolean).pop();
    return id ? `Vimeo Video #${id}` : 'Vimeo Video';
  }
  if (platformId === 'direct') {
    const rawName = parsed.pathname.split('/').filter(Boolean).pop() || 'Uploaded Video';
    return decodeURIComponent(rawName).replace(/\.(mp4|mov|mkv|webm)$/i, '').replace(/[-_]+/g, ' ');
  }
  return 'Imported Video';
}

/**
 * Validate a pasted video URL and identify its platform.
 * Returns { valid, error, normalizedUrl, isHttps, platform, platformLabel, videoId, suggestedTitle }.
 */
export function validateVideoUrl(rawInput) {
  const trimmed = String(rawInput ?? '').trim();

  if (!trimmed) {
    return {
      valid: false,
      error: 'Please paste a video link to continue.',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      error: 'The link cannot contain spaces. Please enter a single valid URL.',
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Enter a complete URL starting with https:// (for example, https://www.youtube.com/watch?v=...).',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'Only HTTPS video links are supported.',
    };
  }

  const isHttps = parsed.protocol === 'https:';
  if (!isHttps) {
    return {
      valid: false,
      error: 'Please use an HTTPS URL (starting with https://) for security.',
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      error: 'The URL hostname is invalid. Please double-check the link.',
    };
  }

  // Match known platform domains
  for (const platform of SUPPORTED_PLATFORMS) {
    if (platform.id === 'direct') continue;
    const matched = platform.domains.some((domain) => matchesDomain(parsed.hostname, domain));
    if (matched) {
      const videoId = platform.id === 'youtube' ? extractYouTubeId(parsed) : null;
      if (platform.id === 'youtube' && !videoId && parsed.pathname === '/') {
        return {
          valid: false,
          error: 'Please paste a link to a specific YouTube video, Short, or youtu.be URL.',
        };
      }
      if (platform.id === 'instagram' && !/\/(reel|reels|p|tv)\//i.test(parsed.pathname)) {
        return {
          valid: false,
          error: 'Please paste a direct Instagram Reel, Post, or Video link.',
        };
      }
      return {
        valid: true,
        error: null,
        normalizedUrl: parsed.toString(),
        isHttps,
        platform: platform.id,
        platformLabel: platform.label,
        videoId,
        suggestedTitle: buildFriendlyTitle(platform.id, parsed, videoId),
      };
    }
  }

  // Match direct video file links (.mp4, .mov, .mkv, .webm)
  if (DIRECT_VIDEO_PATH_REGEX.test(parsed.pathname)) {
    return {
      valid: true,
      error: null,
      normalizedUrl: parsed.toString(),
      isHttps,
      platform: 'direct',
      platformLabel: 'Direct Video URL',
      videoId: null,
      suggestedTitle: buildFriendlyTitle('direct', parsed, null),
    };
  }

  return {
    valid: false,
    error:
      'Unsupported link domain. Supported sources: YouTube, youtu.be, Instagram, TikTok, Vimeo, or direct .mp4/.mov/.mkv/.webm links.',
  };
}

/**
 * Validate a locally selected video File before creating a temporary preview project.
 */
export function validateVideoFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a video file first.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ACCEPTED_VIDEO_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ACCEPTED_VIDEO_MIME_TYPES.includes(file.type);

  if (!hasValidExt && !hasValidMime) {
    return {
      valid: false,
      error: 'Unsupported format. Please choose an MP4, MOV, MKV, or WEBM video file.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty.',
    };
  }

  if (file.size > MAX_DEMO_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 2 GB demo limit. Please select a smaller video.',
    };
  }

  return { valid: true, error: null };
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`;
}
