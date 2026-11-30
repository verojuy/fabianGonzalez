import { useEffect, useState } from "react";
import "./ExperienceBanner.css";
import { useLanguage } from "../../../utils/language";
import { apiUrl } from "../../../utils/api";

export default function ExperienceBanner({ children }) {
  const [, t] = useLanguage();
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPhoto() {
      try {
        const response = await fetch(apiUrl("/api/gallery/banner"), { signal: controller.signal });
        if (!response.ok) throw new Error("No se pudo cargar la fotografía");
        const images = await response.json();
        if (!controller.signal.aborted && images[0]) {
          setPhoto({
            ...images[0],
            optimizedUrl: images[0].url.replace("/upload/", "/upload/f_auto,q_auto,w_1600,c_limit/"),
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) console.error("Banner de experiencia:", error);
      }
    }
    loadPhoto();
    return () => controller.abort();
  }, []);

  return (
    <section className="experience" aria-labelledby="experience-title">
      {photo && <img className="experience__photo" src={photo.optimizedUrl}
        width={photo.width || 3000} height={photo.height || 2000}
        alt="Fotografía de una boda de la colección de Fabián González"
        loading="lazy" decoding="async" />}
      <div className="experience__foreground">
        <div className="experience__message">
          <h2 className="experience__title" id="experience-title">
            {t.experience}
          </h2>
        </div>
        <div className="experience__following">{children}</div>
      </div>
    </section>
  );
}
