"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { usePointerSpring } from "./use-motion";

export function MagneticLink({
  href,
  children,
  surfaceClassName = "",
}: {
  href: string;
  children: ReactNode;
  surfaceClassName?: string;
}) {
  const ref = usePointerSpring<HTMLAnchorElement>();
  return (
    <Link ref={ref} href={href} className="magnetic-link">
      <span className={`magnetic-face ${surfaceClassName}`}>{children}</span>
    </Link>
  );
}
