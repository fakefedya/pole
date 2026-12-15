import Image from "next/image";

import styles from "./links-page.module.css";
import { getPublicImageUrl } from "@/lib/storage/public-image";

const BG_IMAGE = getPublicImageUrl("site/links/links-bg.jpg");

export function LinksBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Image
        src={BG_IMAGE}
        alt=""
        fill
        sizes="100vw"
        fetchPriority="high"
        className={`object-cover object-center ${styles.backgroundImage}`}
      />
      <div className={styles.light} />
      <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/35 to-black/80" />
    </div>
  );
}
