import { FC, KeyboardEvent, PointerEvent, useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const CLOUD = "https://res.cloudinary.com/dc7d3byxg/image/upload";
const WIDTHS = [480, 720, 960, 1280];

/** Значення image_after для колажу, де "до" ліворуч, а "після" праворуч. */
export const SIDE_BY_SIDE = "layout:side-by-side";

type Layout = "stacked" | "side" | "separate";

interface Props {
  imageBefore: string;
  imageAfter?: string | null;
  alt: string;
}

/**
 * Звідки брати два кадри:
 * - image_after порожнє: image_before - колаж, зверху "до", знизу "після";
 * - image_after = SIDE_BY_SIDE: колаж, ліворуч "до", праворуч "після";
 * - інакше image_before і image_after - два окремі фото.
 */
const layoutOf = (imageAfter?: string | null): Layout =>
  !imageAfter ? "stacked" : imageAfter === SIDE_BY_SIDE ? "side" : "separate";

const CROPS: Record<Exclude<Layout, "separate">, [string, string]> = {
  stacked: ["c_crop,w_1.0,h_0.5,g_north", "c_crop,w_1.0,h_0.5,g_south"],
  side: ["c_crop,w_0.5,h_1.0,g_west", "c_crop,w_0.5,h_1.0,g_east"],
};

const url = (publicId: string, width: number, crop?: string) =>
  `${CLOUD}/${crop ? `${crop}/` : ""}c_limit,w_${width},f_auto,q_auto/${publicId}`;

const sources = (publicId: string, crop?: string) => ({
  src: url(publicId, 960, crop),
  srcSet: WIDTHS.map((w) => `${url(publicId, w, crop)} ${w}w`).join(", "),
});

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/**
 * Порівняння до і після: повзунок тягнуть мишею чи пальцем або рухають стрілками.
 * Ліворуч від повзунка "до", праворуч "після": повзунок ліворуч відкриває "після", праворуч - "до".
 */
export const BeforeAfterSlider: FC<Props> = ({ imageBefore, imageAfter, alt }) => {
  const { t } = useTranslation();
  const [position, setPosition] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const layout = layoutOf(imageAfter);
  const [cropBefore, cropAfter] = layout === "separate" ? [undefined, undefined] : CROPS[layout];
  const before = sources(imageBefore, cropBefore);
  const after = sources(layout === "separate" ? imageAfter! : imageBefore, cropAfter);
  const [width, height] = layout === "side" ? [480, 960] : layout === "stacked" ? [960, 480] : [960, 640];
  const sizes = layout === "side" ? "(min-width: 1024px) 25vw, 50vw" : "(min-width: 1024px) 50vw, 100vw";

  const moveTo = useCallback((clientX: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (box && box.width) setPosition(clamp(((clientX - box.left) / box.width) * 100));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 5;
    const next: Record<string, number> = {
      ArrowLeft: position - step,
      ArrowDown: position - step,
      ArrowRight: position + step,
      ArrowUp: position + step,
      Home: 0,
      End: 100,
    };
    if (e.key in next) {
      e.preventDefault();
      setPosition(clamp(next[e.key]));
    }
  };

  const label = "absolute top-4 rounded-full bg-white/95 text-darkGray text-sm md:text-base font-semibold px-4 py-1.5 shadow pointer-events-none transition-opacity duration-200";

  return (
    <figure
      className={[
        "relative w-full mx-auto overflow-hidden rounded-[2rem] bg-paleOlive/40",
        layout === "side" ? "max-w-xs" : "max-w-xl lg:max-w-none",
      ].join(" ")}
    >
      <div
        ref={boxRef}
        className="relative select-none cursor-ew-resize [touch-action:pan-y]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...after}
          sizes={sizes}
          width={width}
          height={height}
          alt={`${alt}. ${t("Після")}`}
          decoding="async"
          draggable={false}
          className="block w-full h-auto"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...before}
          sizes={sizes}
          width={width}
          height={height}
          alt={`${alt}. ${t("До")}`}
          decoding="async"
          draggable={false}
          {...{ fetchpriority: "high" }}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />

        <span className={`${label} left-4`} style={{ opacity: position < 12 ? 0 : 1 }}>
          {t("До")}
        </span>
        <span className={`${label} right-4`} style={{ opacity: position > 88 ? 0 : 1 }}>
          {t("Після")}
        </span>

        <div
          role="slider"
          tabIndex={0}
          aria-label={t("Порівняння до і після")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${t("До")} ${Math.round(position)}%, ${t("Після")} ${Math.round(100 - position)}%`}
          onKeyDown={onKeyDown}
          className="absolute inset-y-0 w-12 -ml-6 outline-none group"
          style={{ left: `${position}%` }}
        >
          <span className="absolute inset-y-0 left-1/2 -ml-px w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.35)]" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-white text-darkGray shadow-lg ring-darkGray/40 group-focus-visible:ring-4">
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </figure>
  );
};
