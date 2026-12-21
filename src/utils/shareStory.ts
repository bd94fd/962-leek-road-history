export type ShareStoryOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

function buildStoryShareUrl(storyId: string): string {
  const encodedId = encodeURIComponent(storyId);
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${window.location.pathname}#tab=explore&story=${encodedId}`;
  }
  return `#tab=explore&story=${encodedId}`;
}

export async function shareStoryLink({
  storyId,
  title,
  hook,
}: {
  storyId: string;
  title: string;
  hook?: string;
}): Promise<ShareStoryOutcome> {
  const shareUrl = buildStoryShareUrl(storyId);
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `${title} — 962 Leek Road & Bucknall History`,
        text: hook ?? title,
        url: shareUrl,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  try {
    const { copyTextToClipboard } = await import('./citationFormat');
    const copied = await copyTextToClipboard(shareUrl);
    return copied ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}
