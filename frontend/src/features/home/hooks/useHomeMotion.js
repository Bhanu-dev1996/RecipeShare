"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "./useReducedMotion";

let scrollTriggerRegistered = false;

export function useHomeMotion({
  rootRef,
  motionPaused = false,
  dataVersion = "",
}) {
  const prefersReducedMotion = useReducedMotion();
  const decorativeTweensRef = useRef([]);

  // Hero entrance + ScrollTrigger reveals (cleanly reverted on unmount / route change)
  useEffect(() => {
    const root = rootRef?.current;
    if (!root || prefersReducedMotion) return;

    if (!scrollTriggerRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      scrollTriggerRegistered = true;
    }

    const ctx = gsap.context(() => {
      // 1. Hero staggered heading lines (500-700ms with 80ms stagger) + sub-actions (< 900ms total)
      const heroLines = root.querySelectorAll("[data-hero-line]");
      const heroSubs = root.querySelectorAll("[data-hero-sub]");
      const heroVisual = root.querySelector("[data-hero-visual]");

      if (heroLines.length > 0 || heroSubs.length > 0) {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (heroLines.length > 0) {
          tl.from(heroLines, {
            y: 18,
            opacity: 0,
            duration: 0.56,
            stagger: 0.08,
            clearProps: "transform,opacity",
          });
        }
        if (heroSubs.length > 0) {
          tl.from(
            heroSubs,
            {
              y: 14,
              opacity: 0,
              duration: 0.45,
              stagger: 0.07,
              clearProps: "transform,opacity",
            },
            heroLines.length > 0 ? "-=0.34" : 0
          );
        }
        if (heroVisual) {
          tl.from(
            heroVisual,
            {
              y: 16,
              opacity: 0,
              duration: 0.58,
              clearProps: "transform,opacity",
            },
            0.12
          );
        }
      }

      // 2. ScrollTrigger one-shot section reveals
      const revealGroups = [
        { trigger: "[data-section='trending']", items: "[data-reveal-trending]", stagger: 0.06, y: 18 },
        { trigger: "[data-section='cuisines']", items: "[data-reveal-cuisine]", stagger: 0.05, y: 14 },
        { trigger: "[data-section='latest']", items: "[data-reveal-latest]", stagger: 0.06, y: 18 },
        { trigger: "[data-section='creators']", items: "[data-reveal-creator]", stagger: 0.07, y: 16 },
        { trigger: "[data-section='how-it-works']", items: "[data-reveal-step]", stagger: 0.1, y: 18 },
        { trigger: "[data-section='community-cta']", items: "[data-reveal-cta]", stagger: 0.08, y: 16 },
      ];

      revealGroups.forEach(({ trigger, items, stagger, y }) => {
        const triggerEl = root.querySelector(trigger);
        const targets = root.querySelectorAll(items);
        if (!triggerEl || targets.length === 0) return;

        gsap.from(targets, {
          y,
          opacity: 0,
          duration: 0.52,
          stagger,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 86%",
            once: true,
          },
        });
      });

      // 3. Subtle decorative parallax on Cuisines and Community CTA
      const cuisineDecor = root.querySelector("[data-parallax-cuisines]");
      if (cuisineDecor) {
        gsap.to(cuisineDecor, {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-section='cuisines']",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }

      const ctaDecor = root.querySelector("[data-cta-parallax]");
      if (ctaDecor) {
        gsap.to(ctaDecor, {
          y: -22,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-section='community-cta']",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, root);

    return () => {
      ctx.revert();
    };
  }, [rootRef, prefersReducedMotion, dataVersion]);

  // Continuous decorative motion (floating ingredients 6-12px + 55s slow plate rotation)
  useEffect(() => {
    const root = rootRef?.current;
    decorativeTweensRef.current.forEach((tw) => tw.kill());
    decorativeTweensRef.current = [];

    if (!root || prefersReducedMotion || motionPaused) return;

    const ctx = gsap.context(() => {
      const floatItems = root.querySelectorAll("[data-float-ingredient]");
      floatItems.forEach((el, idx) => {
        const distance = 7 + (idx % 3) * 2; // 7px, 9px, 11px within 6-12px spec
        const duration = 5.2 + (idx % 3) * 0.7; // 5.2s - 6.6s within 5-7s spec
        const tw = gsap.to(el, {
          y: idx % 2 === 0 ? -distance : distance,
          duration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: idx * 0.35,
        });
        decorativeTweensRef.current.push(tw);
      });

      const plate = root.querySelector("[data-plate-rotate]");
      if (plate) {
        const tw = gsap.to(plate, {
          rotation: 360,
          duration: 55,
          repeat: -1,
          ease: "none",
        });
        decorativeTweensRef.current.push(tw);
      }
    }, root);

    return () => {
      decorativeTweensRef.current.forEach((tw) => tw.kill());
      decorativeTweensRef.current = [];
      ctx.revert();
    };
  }, [rootRef, prefersReducedMotion, motionPaused]);

  return { prefersReducedMotion };
}
