import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";

import "swiper/css";

import styles from "./BannerSwiper.module.css";

import colecionismoDesktop from "../../assets/banners/pokebox-colecionismo-desktop.webp";
import colecionismoMobile from "../../assets/banners/pokebox-colecionismo-mobile.webp";

import expansoesDesktop from "../../assets/banners/pokebox-expansoes-desktop.webp";
import expansoesMobile from "../../assets/banners/pokebox-expansoes-mobile.webp";

import batalhaDesktop from "../../assets/banners/pokebox-batalha-desktop.webp";
import batalhaMobile from "../../assets/banners/pokebox-batalha-mobile.webp";

const mediaQuery = "(prefers-reduced-motion: reduce)";

const banners = [
  {
    id: 1,
    titulo: "Encontre sua próxima raridade",
    descricao: "Troque suas cartas repetidas com outros colecionadores de Pokémon TCG.",
    textoBotao: "Explorar cartas",
    link: "/catalogo",
    imagemDesktop: colecionismoDesktop,
    imagemMobile: colecionismoMobile,
    alt: "Banner promocional de cartas raras de Pokémon TCG",
  },
  {
    id: 2,
    titulo: "Troque suas cartas repetidas.",
    descricao:
      "Anuncie o que sobra na sua coleção e encontre quem tem o que você procura.",
    textoBotao: "Ver marketplace",
    link: "/marketplace",
    imagemDesktop: batalhaDesktop,
    imagemMobile: batalhaMobile,
    alt: "Banner promocional de troca de cartas repetidas",
  },
  {
    id: 3,
    titulo: "Todas as cartas em um só lugar",
    descricao: "Busque qualquer carta de Pokémon TCG e monte sua coleção e sua wishlist.",
    textoBotao: "Explorar o catálogo",
    link: "/catalogo",
    imagemDesktop: expansoesDesktop,
    imagemMobile: expansoesMobile,
    alt: "Banner do catálogo de cartas de Pokémon TCG",
  },
];

function subscribe(callback) {
  const query = window.matchMedia(mediaQuery);

  query.addEventListener("change", callback);

  return () => {
    query.removeEventListener("change", callback);
  };
}

function getSnapshot() {
  return window.matchMedia(mediaQuery).matches;
}

function getServerSnapshot() {
  return false;
}

export default function BannerSwiper() {
  const slider = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduzirMovimento = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (reduzirMovimento || paused || hovered) return;
    const timer = setTimeout(() => slider.current?.slideNext(), 5000);
    return () => clearTimeout(timer);
  }, [active, reduzirMovimento, paused, hovered]);

  return (
    <section
      className={styles.bannerSection}
      aria-label="Destaques da PokeBox"
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
    >
      <Swiper
        className={styles.swiper}
        onSwiper={(swiper) => { slider.current = swiper; }}
        onSlideChange={(swiper) => setActive(swiper.realIndex)}
        onSliderFirstMove={() => setPaused(true)}
        slidesPerView={1}
        loop={true}
        speed={reduzirMovimento ? 0 : 420}
      >
        {banners.map((banner, index) => (
          <SwiperSlide key={banner.id}>
            <article className={styles.banner} inert={active !== index}>
              <picture className={styles.bannerPicture}>
                <source
                  media="(max-width: 768px)"
                  srcSet={banner.imagemMobile}
                />

                <img
                  className={styles.bannerImage}
                  src={banner.imagemDesktop}
                  alt={banner.alt}
                  fetchPriority={banner.id === 1 ? "high" : "auto"}
                  loading={banner.id === 1 ? "eager" : "lazy"}
                />
              </picture>

              <div className={styles.bannerContent}>
                <h1 className={styles.bannerTitle}>
                  {banner.titulo}
                </h1>

                <p className={styles.bannerDescription}>
                  {banner.descricao}
                </p>

                <Link
                  to={banner.link}
                  onFocus={() => setPaused(true)}
                  className={styles.bannerButton}
                >
                  {banner.textoBotao}
                </Link>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className={styles.controls}>
        {banners.map((banner, index) => (
          <button
            key={banner.id}
            type="button"
            className={styles.indicator}
            aria-current={active === index ? "true" : undefined}
            aria-label={`Mostrar destaque ${index + 1} de ${banners.length}: ${banner.titulo}`}
            onClick={() => {
              setPaused(true);
              slider.current?.slideToLoop(index);
            }}
          />
        ))}
        {!reduzirMovimento && (
          <button
            type="button"
            aria-label={paused ? "Retomar destaques" : "Pausar destaques"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  );
}
