// Muted, looping, autoplaying YouTube embed used as a background reel.
// YouTube only loops a single video when it is also passed as the playlist.

export const SHOWCASE_VIDEO_ID = "PuwzRrZUVr8";

export default function YouTubeLoop({ id = SHOWCASE_VIDEO_ID, title = "Livibe showcase reel", poster, className = "" }) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    loop: "1",
    playlist: id,
    controls: "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    disablekb: "1",
    iv_load_policy: "3",
  });
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-black bg-cover bg-center ${className}`}
      style={poster ? { backgroundImage: `url(${poster})` } : undefined}
    >
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[calc(100%+2px)] w-[calc(100%+2px)] -translate-x-1/2 -translate-y-1/2 border-0"
      />
    </div>
  );
}
