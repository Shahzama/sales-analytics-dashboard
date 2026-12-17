// Windows does not render flag emojis (it shows letters like "IN"), so flags
// are loaded as small images from flagcdn.com, keyed by ISO country code.
export default function Flag({ code, size = 'sm' }) {
  const [width, height, cdnWidth] = size === 'lg' ? [48, 36, 80] : [28, 21, 40];
  return (
    <img
      src={`https://flagcdn.com/w${cdnWidth}/${code.toLowerCase()}.png`}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      className="shrink-0 rounded-sm bg-slate-100 object-cover shadow-sm ring-1 ring-slate-900/5"
      style={{ width, height }}
    />
  );
}
