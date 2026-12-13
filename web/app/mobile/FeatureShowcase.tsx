"use client";
// The /mobile feature tour: on desktop one large phone stays in view while the feature list scrolls
// past it, and the phone shows the screen of the feature at the middle of the viewport. Under 900px
// each feature shows its own phone instead (the sticky stage is hidden).
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./mobile.module.css";

export type Feature = { title: string; line: string; src: string; alt: string; width: number; height: number };

export function FeatureShowcase({ features }: { features: Feature[] }) {
  const [active, setActive] = useState(0);
  const items = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of items.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={styles.showcase}>
      <ol className={styles.tour}>
        {features.map((f, i) => (
          <li
            key={f.title}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            className={`${styles.tourItem} ${i === active ? styles.tourItemOn : ""}`}
          >
            <span className={styles.tourNum}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className={styles.tourTitle}>{f.title}</h3>
            <p className={styles.tourLine}>{f.line}</p>
            <div className={`${styles.phone} ${styles.tourPhone}`}>
              <Image src={f.src} alt={f.alt} width={f.width} height={f.height} sizes="(max-width: 900px) 78vw, 320px" className={styles.screen} />
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.stage} aria-hidden="true">
        <div className={`${styles.phone} ${styles.stagePhone}`}>
          <div className={styles.stageScreens}>
            {features.map((f, i) => (
              <Image
                key={f.src}
                src={f.src}
                alt=""
                width={f.width}
                height={f.height}
                sizes="380px"
                className={`${styles.screen} ${styles.stageScreen} ${i === active ? styles.stageScreenOn : ""}`}
              />
            ))}
          </div>
        </div>
        <div className={styles.stageDots}>
          {features.map((f, i) => (
            <span key={f.src} className={i === active ? styles.dotOn : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}
