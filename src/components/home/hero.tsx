import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import { MaskLines } from "@/components/motion";
import { Arrow, cta } from "@/components/site/cta";
import type { SiteSettings } from "@/lib/content.types";
import { prefersReducedMotion } from "@/lib/motion";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

export function Hero({ settings }: { settings: SiteSettings }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState("");
  const [playing, setPlaying] = useState(false);
  const hasVideo = settings.hero_video_url !== "";

  function pickSource() {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    return mobile && settings.hero_video_mobile_url
      ? settings.hero_video_mobile_url
      : settings.hero_video_url;
  }

  useEffect(() => {
    if (!hasVideo) return;
    // The video is skipped on data-saving or slow connections and for reduced motion;
    // the poster photograph stays, and the visitor can still start the video.
    const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    const constrained =
      connection?.saveData === true || (connection?.effectiveType ?? "").includes("2g");
    if (constrained || prefersReducedMotion()) return;
    setSrc(pickSource());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasVideo]);

  function toggle() {
    const video = videoRef.current;
    if (!video || src === "") {
      setSrc(pickSource());
      return;
    }
    if (video.paused) void video.play();
    else video.pause();
  }

  return (
    <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-navy text-navy-foreground">
      <img
        src={settings.hero_poster_url}
        alt=""
        fetchPriority="high"
        width={1920}
        height={1080}
        className="absolute inset-0 -z-20 size-full object-cover object-[68%_50%] md:object-center"
      />
      {src !== "" ? (
        <video
          ref={videoRef}
          key={src}
          src={src}
          poster={settings.hero_poster_url}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 -z-20 size-full object-cover object-[68%_50%] md:object-center"
        />
      ) : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-navy/90 via-navy/30 to-navy/45" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-navy/60 via-navy/10 to-transparent" />

      <div className="container-x pt-36 pb-24 md:pb-10 lg:pb-12">
        <p className="eyebrow fade-up">{settings.hero_eyebrow}</p>
        <MaskLines
          as="h1"
          immediate
          delay={150}
          lines={settings.hero_headline.split("\n")}
          className="display-xl mt-5"
        />
        <div className="grid-12 mt-10 items-end gap-y-8 border-t border-navy-foreground/25 pt-8 lg:mt-14">
          <p
            className="lede fade-up col-span-12 max-w-xl text-navy-foreground/90 md:col-span-6 lg:col-span-5"
            style={{ animationDelay: "520ms" }}
          >
            {settings.hero_subtext}
          </p>
          <div
            className="fade-up col-span-12 flex flex-wrap gap-3 md:col-span-6 md:justify-end lg:col-span-7"
            style={{ animationDelay: "640ms" }}
          >
            <Link to="/appointments" className={cta({ variant: "teal", size: "lg" })}>
              Book an Appointment
              <Arrow />
            </Link>
            <Link to="/specialities" className={cta({ variant: "ghostLight", size: "lg" })}>
              Explore Our Specialities
            </Link>
          </div>
        </div>
        <div className="mt-10 hidden items-center justify-between md:flex">
          <a href="#quick-access" className="eyebrow flex items-center gap-4 text-navy-foreground/80">
            <span className="relative block h-12 w-px overflow-hidden bg-navy-foreground/25">
              <span className="scroll-cue absolute inset-0 bg-navy-foreground" />
            </span>
            Scroll
          </a>
          {hasVideo ? (
            <button
              type="button"
              onClick={toggle}
              className="eyebrow inline-flex items-center gap-2.5 py-2 text-navy-foreground/80 transition-colors hover:text-navy-foreground"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-3.5" />
              ) : (
                <Play aria-hidden="true" className="size-3.5" />
              )}
              {playing ? "Pause video" : "Play video"}
            </button>
          ) : null}
        </div>
        {hasVideo ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="absolute top-24 right-5 inline-flex size-11 items-center justify-center border border-navy-foreground/40 md:hidden"
          >
            {playing ? (
              <Pause aria-hidden="true" className="size-4" />
            ) : (
              <Play aria-hidden="true" className="size-4" />
            )}
          </button>
        ) : null}
      </div>
    </section>
  );
}
