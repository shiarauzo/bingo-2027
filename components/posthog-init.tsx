"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  bootPosthog,
  capturePageview,
  rememberRef,
} from "@/lib/analytics";

function PostHogPageview() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    bootPosthog();
    const ref = searchParams.get("ref");
    if (ref) rememberRef(ref);
    capturePageview();
  }, [pathname, search, searchParams]);

  return null;
}

export function PostHogInit() {
  return (
    <Suspense fallback={null}>
      <PostHogPageview />
    </Suspense>
  );
}
