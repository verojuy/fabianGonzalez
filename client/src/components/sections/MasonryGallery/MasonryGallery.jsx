import { useEffect, useRef, useState } from "react";
import "./MasonryGallery.css";
import {Link} from "react-router-dom"
import useRevealOnce from "../../../hooks/useRevealOnce";
import { useLanguage } from "../../../utils/language";
import { apiUrl } from "../../../utils/api";
import { getCloudinaryUrl } from "../../../utils/cloudinary";

const rows = [[0, 1, 2], [3, 4], [5, 6, 7], [8, 9]];

export default function MasonryGallery() {
  const [, t] = useLanguage();
  const sectionRef = useRef(null);
  useRevealOnce(sectionRef);
  const [images, setImages] = useState([]);
  const [galleryError, setGalleryError] = useState("");

  // ✅ lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadImages() {
      try {
        const response = await fetch(apiUrl("/api/gallery/portfolio"), { signal: controller.signal });
        if (!response.ok) throw new Error("No se pudo cargar el portfolio");
        const data = await response.json();
        const selection = data.map(({ id, width, height }) => ({
          id,
          width: width || 3000,
          height: height || 2000,
          thumb: getCloudinaryUrl(id, { width: 800 }),
          full: getCloudinaryUrl(id),
        }));

        for (let i = selection.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [selection[i], selection[j]] = [selection[j], selection[i]];
        }

        if (!controller.signal.aborted) setImages(selection.slice(0, 10));
      } catch {
        if (!controller.signal.aborted) setGalleryError("No se pudieron cargar las fotografías.");
      }
    }
    loadImages();
    return () => controller.abort();
  }, []);

  const openLightbox = (idx) => {
    setActiveIndex(idx);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  // ✅ bloquear scroll + teclado
  useEffect(() => {
    if (!lightboxOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen]);

  return (
    <section className="mg home-portfolio" aria-label="Portfolio" id="portfolio" ref={sectionRef}>
      <div className="mg__wrap">
        <header className="mg__header">
          <p className="mg__eyebrow" data-home-reveal>FABIÁN GONZÁLEZ · PORTFOLIO</p>
          <h1 className="mg__title" data-home-reveal data-reveal-delay="80">
            <span className="mg__titleEm">{t.portfolioTitle}</span>
          </h1>
          <p className="mg__lead" data-home-reveal data-reveal-delay="160">
            {t.portfolioLead}
          </p>
        </header>

        {galleryError && <p role="status">{galleryError}</p>}
        <div className="mg__grid">
          {rows.map((row, rowIndex) => (
            <div className="home-portfolio__row" key={rowIndex}>
          {row.filter((idx) => images[idx]).map((idx, position) => (
            <figure
              key={images[idx].id}
              className="mg__item"
              style={{ "--photo-ratio": images[idx].width / images[idx].height }}
              data-home-reveal
              data-reveal-delay={position * 90}
            >
              <button
                type="button"
                className="mg__btn"
                onClick={() => openLightbox(idx)}
                aria-label={`${t.openPhoto} ${idx + 1}`}
              >
                <img className="mg__img" src={images[idx].thumb} alt={`Portfolio ${idx + 1}`} loading="lazy"
                  width={images[idx].width} height={images[idx].height} decoding="async" />
              </button>
            </figure>
          ))}
            </div>
          ))}
        </div>
        <Link className="mg__footer mg__fullLink" to="/portfolio">
           {t.fullPortfolio}
        </Link>
      </div>

      {/* ✅ LIGHTBOX */}
      {lightboxOpen && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={t.gallery}>
          <button className="lb__overlay" aria-label={t.close} onClick={closeLightbox} />

          <div className="lb__bar">
            <span className="lb__count">
              {activeIndex + 1}/{images.length}
            </span>

            <button className="lb__close" aria-label={t.close} onClick={closeLightbox}>
              ✕
            </button>
          </div>

          <button className="lb__nav lb__nav--left" aria-label={t.previous} onClick={prev}>
            ‹
          </button>

          <figure className="lb__frame">
            <img className="lb__img" src={images[activeIndex]?.full} alt={`Foto ${activeIndex + 1}`} />
          </figure>

          <button className="lb__nav lb__nav--right" aria-label={t.next} onClick={next}>
            ›
          </button>
        </div>
      )}
    </section>
  );
}
