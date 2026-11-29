"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Utensils } from "lucide-react";
import styles from "./dish-orbit-carousel.module.css";

gsap.registerPlugin(ScrollTrigger);

export interface OrbitDish {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image?: string;
  accent: string;
  action: React.ReactNode;
}

export function DishOrbitCarousel({ dishes }: { dishes: OrbitDish[] }) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const outgoingPlate = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const arc = useRef<SVGPathElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const current = useRef(0);
  const previous = useRef<number>();
  const direction = useRef(1);
  const trigger = useRef<ScrollTrigger>();
  const [selected, setSelected] = useState(0);
  const count = dishes.length;
  const index = Math.min(selected, count - 1);
  const dish = dishes[index];

  useLayoutEffect(() => {
    const strip = options.current;
    const active = strip?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (!strip || !active) return;
    const viewport = strip.getBoundingClientRect();
    const button = active.getBoundingClientRect();
    if (button.left < viewport.left || button.right > viewport.right) {
      strip.scrollLeft += button.left - viewport.left - (viewport.width - button.width) / 2;
    }
  }, [index]);

  useLayoutEffect(() => {
    if (count < 2 || !track.current || !stage.current) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 800px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
      const scroll = ScrollTrigger.create({
        trigger: track.current,
        start: "top 96px",
        end: () => "+=" + 170 * (count - 1),
        pin: stage.current,
        onUpdate: ({ progress }) => {
          const next = Math.round(progress * (count - 1));
          if (next === current.current) return;
          direction.current = next > current.current ? 1 : -1;
          previous.current = current.current;
          current.current = next;
          setSelected(next);
        },
      });
      trigger.current = scroll;
      return () => { trigger.current = undefined; };
    });
    return () => media.revert();
  }, [count]);

  useLayoutEffect(() => {
    if (!dish || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = gsap.context(() => {
      const orbit = gsap.timeline();
      if (outgoingPlate.current) {
        orbit.fromTo(outgoingPlate.current, { rotation: 0, autoAlpha: 1 }, {
          rotation: -33 * direction.current, autoAlpha: 0, duration: 0.42, ease: "power2.in",
        }, 0);
      }
      orbit.fromTo(plate.current, { rotation: 33 * direction.current, opacity: 0 }, {
        rotation: 0, opacity: 1, duration: 0.66, ease: "power3.out",
      }, outgoingPlate.current ? 0.12 : 0);
      gsap.fromTo(details.current, { x: 16 * direction.current, opacity: 0 }, {
        x: 0, opacity: 1, duration: 0.44, ease: "power2.out",
      });
      gsap.fromTo(arc.current, { rotation: -12 * direction.current }, {
        rotation: 0, duration: 0.8, ease: "power2.out",
      });
    }, stage);
    return () => animation.revert();
  }, [dish?.id]); // Animate only when the selected product changes.

  function go(target: number, movement?: number) {
    if (count < 2) return;
    const next = (target + count) % count;
    if (next === current.current) return;
    direction.current = movement ?? Math.sign(next - current.current);
    previous.current = current.current;
    current.current = next;
    const scroll = trigger.current;
    if (scroll?.isActive && count > 1) {
      scroll.scroll(scroll.start + (scroll.end - scroll.start) * next / (count - 1));
    }
    setSelected(next);
  }

  if (!dish) return null;
  const outgoing = previous.current === undefined ? undefined : dishes[previous.current];

  return (
    <div className={styles.track} ref={track}>
      <div
        ref={stage}
        className={styles.stage}
        style={{ "--orbit-accent": dish.accent } as React.CSSProperties}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Produtos em destaque"
        tabIndex={0}
        onKeyDown={(event) => {
          const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (!step || count < 2) return;
          event.preventDefault();
          go(index + step, step);
        }}
      >
        <div
          className={styles.visual}
          onPointerDown={(event) => {
            if (event.pointerType !== "touch") return;
            gesture.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { gesture.current = null; }}
          onPointerUp={(event) => {
            const start = gesture.current;
            gesture.current = null;
            if (!start) return;
            const x = event.clientX - start.x;
            if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(event.clientY - start.y) * 1.4) {
              const step = x < 0 ? 1 : -1;
              go(index + step, step);
            }
          }}
        >
          <svg className={styles.arc} viewBox="0 0 560 400" aria-hidden="true">
            <path ref={arc} d="M22 155C94 324 278 382 504 218C410 408 133 432 22 155Z" />
          </svg>
          {outgoing && (
            <div className={`${styles.plate} ${styles.outgoing}`} ref={outgoingPlate} aria-hidden="true">
              {outgoing.image ? <img src={outgoing.image} alt="" draggable={false} /> : <Utensils size={72} />}
            </div>
          )}
          <div className={styles.plate} ref={plate}>
            {dish.image ? <img src={dish.image} alt="" draggable={false} /> : <Utensils aria-hidden="true" size={72} />}
          </div>
        </div>
        <div className={styles.details} ref={details} id={id}>
          <div aria-live="polite" aria-atomic="true">
            <p className={styles.category}>{dish.category}</p>
            <h3>{dish.title}</h3>
            {dish.description && <p className={styles.description}>{dish.description}</p>}
          </div>
          {dish.action}
        </div>
        {count > 1 && (
          <div className={styles.navigation} aria-label="Navegação dos destaques">
            <button type="button" className={styles.arrow} aria-label="Produto anterior" onClick={() => go(index - 1, -1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <div className={styles.options} ref={options}>
              {dishes.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.title}
                  aria-current={position === index ? "true" : undefined}
                  aria-controls={id}
                  className={styles.thumbnail}
                  onClick={() => go(position)}
                >
                  {item.image ? <img src={item.image} alt="" draggable={false} /> : <Utensils aria-hidden="true" size={20} />}
                </button>
              ))}
            </div>
            <button type="button" className={styles.arrow} aria-label="Próximo produto" onClick={() => go(index + 1, 1)}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
