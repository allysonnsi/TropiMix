"use client";

import { useState } from "react";
import styles from "./product-film.module.css";

export default function ProductFilm() {

  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.media}>
      <video
        src="/videos/abacaxi-tropimix.mp4"
        className={styles.video}
        width={1280}
        height={720}
        poster="/videos/abacaxi-tropimix.webp"
        preload="metadata"
        autoPlay
        loop
        disablePictureInPicture
        disableRemotePlayback
        playsInline
        muted
        controls={false}
        aria-label="Vídeo sem áudio: abacaxi temperado em close e uma pessoa experimentando"
        onError={() => setFailed(true)}
      />

      {failed && <p className={styles.error} role="status">O vídeo não carregou. Conheça os sabores no cardápio.</p>}
    </div>
  );
}
