export interface Embed {
  kind: 'instagram' | 'tiktok' | 'youtube';
  label: string;
  /** the platform's own embed player; the post stays on the platform */
  src: string;
  /** link to the original post */
  href: string;
  height: number;
  /** false = the platform's embed only shows an "open in the app" wall, so a link card is shown instead */
  inline: boolean;
  /** account that posted it, when the link contains it */
  author?: string;
}

/** Turns a pasted post link into the platform's official embed. Returns null for anything else. */
export function parsePost(raw: string): Embed | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, '');
  const path = url.pathname;

  if (host === 'instagram.com') {
    const m = path.match(/\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    if (!m) return null;
    const type = m[1] === 'reels' ? 'reel' : m[1];
    const href = `https://www.instagram.com/${type}/${m[2]}/`;
    return { kind: 'instagram', label: 'Instagram', href, src: `${href}embed`, height: 560, inline: true };
  }
  if (host === 'tiktok.com') {
    const m = path.match(/\/video\/(\d+)/);
    if (!m) return null;
    return {
      kind: 'tiktok',
      label: 'TikTok',
      href: `https://www.tiktok.com${path.replace(/\/$/, '')}`,
      src: `https://www.tiktok.com/player/v1/${m[1]}?description=1&music_info=0`,
      height: 740,
      // checked 2026-12-08: TikTok's embed players (embed/v2 and player/v1) show a "watch on TikTok" wall instead of the video
      inline: false,
      author: path.match(/^\/@([^/]+)/)?.[1],
    };
  }
  if (host === 'youtube.com' || host === 'youtu.be') {
    const id =
      host === 'youtu.be'
        ? path.slice(1)
        : (path.match(/\/(shorts|embed)\/([A-Za-z0-9_-]+)/)?.[2] ?? url.searchParams.get('v'));
    if (!id || !/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
    return {
      kind: 'youtube',
      label: 'YouTube',
      href: `https://www.youtube.com/watch?v=${id}`,
      src: `https://www.youtube-nocookie.com/embed/${id}`,
      height: path.includes('/shorts/') ? 620 : 240,
      inline: true,
    };
  }
  return null;
}

export const parsePosts = (urls?: string[]) => (urls ?? []).map(parsePost).filter((e): e is Embed => !!e);
