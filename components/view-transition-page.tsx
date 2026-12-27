"use client";

import { ViewTransition, type PropsWithChildren } from "react";

export default function ViewTransitionPage({
  children,
}: PropsWithChildren) {
  return (
    <ViewTransition
      enter="slide-up"
      exit={"slide-down"}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
