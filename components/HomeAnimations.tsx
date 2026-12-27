"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HomeAnimations({
    children,
}: {
    children: React.ReactNode;
}) {
    const scopeRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            // General animations (respects reduced motion)
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                // 1. Hero entrance
                gsap.from("[data-hero-item]", {
                    y: 22,
                    opacity: 0,
                    duration: 0.6,
                    ease: "power3.out",
                    stagger: 0.08,
                    clearProps: "transform,opacity",
                });

                gsap.from("[data-hero-visual]", {
                    scale: 0.96,
                    opacity: 0,
                    duration: 0.75,
                    delay: 0.12,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                });

                // 2. Section headings reveal
                gsap.utils
                    .toArray<HTMLElement>("[data-reveal]")
                    .forEach((el) => {
                        gsap.from(el, {
                            y: 28,
                            opacity: 0,
                            duration: 0.65,
                            ease: "power2.out",
                            clearProps: "transform,opacity",
                            scrollTrigger: {
                                trigger: el,
                                start: "top 90%",
                            },
                        });
                    });

                // 3. "What I Build" cards batch reveal
                ScrollTrigger.batch("[data-card]", {
                    start: "top 80%",
                    onEnter: (batch) => {
                        gsap.from(batch, {
                            y: 30,
                            opacity: 0,
                            duration: 0.55,
                            ease: "power2.out",
                            stagger: 0.08,
                            clearProps: "transform,opacity",
                        });
                    },
                });

                // 4. "How I Think" rows stagger
                ScrollTrigger.batch("[data-row]", {
                    start: "top 90%",
                    once: true,
                    onEnter: (batch) => {
                        gsap.from(batch, {
                            x: -18,
                            opacity: 0,
                            duration: 0.5,
                            ease: "power2.out",
                            stagger: 0.07,
                            clearProps: "transform,opacity",
                        });
                    },
                });
            });

            // Desktop-only pinned horizontal project scroll
            mm.add(
                "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
                () => {
                    const pinSection =
                        scopeRef.current?.querySelector<HTMLElement>(
                            "[data-projects-pin]",
                        );
                    const track = scopeRef.current?.querySelector<HTMLElement>(
                        "[data-projects-track]",
                    );

                    if (!pinSection || !track) return;

                    const getScrollAmount = () =>
                        Math.max(
                            0,
                            track.scrollWidth -
                                track.parentElement!.clientWidth,
                        );

                    if (getScrollAmount() <= 0) return;

                    gsap.to(track, {
                        x: () => -getScrollAmount(),
                        ease: "none",
                        scrollTrigger: {
                            trigger: pinSection,
                            pin: true,
                            scrub: 0.8,
                            start: "top -10%",
                            end: () => `+=${getScrollAmount()}`,
                            anticipatePin: 1,
                            invalidateOnRefresh: true,
                        },
                    });
                },
            );

            return () => mm.revert();
        },
        { scope: scopeRef },
    );

    return <div ref={scopeRef}>{children}</div>;
}
