/* Deteksi link YouTube (watch/shorts/youtu.be/embed) → URL embed untuk iframe.
   Bukan YouTube → null (diputar sebagai file video langsung). */
export function youtubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/,
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}
