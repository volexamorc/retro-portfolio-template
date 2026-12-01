"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getLayout, getServerLayout, resetLayout, subscribeLayout, switchLayout } from "@/lib/layout";
import LayoutSwitch from "./LayoutSwitch";

// the retro layout is only loaded when someone opens it
const RetroDesktop = dynamic(() => import("@/components/retro/RetroDesktop"), { ssr: false });

const BAR_COLOR: Record<string, string> = { "2": "#c0c0c0" };

// wraps every page. Layout 1 is the normal page plus the "?" icon on the home screen.
// Layout 2 is the retro desktop. "Shut Down" there goes back to layout 1.
export default function LayoutGate({ children }: { children: React.ReactNode }) {
  const layout = useSyncExternalStore(subscribeLayout, getLayout, getServerLayout);
  const path = usePathname();
  const router = useRouter();

  // when someone leaves and comes back (another tab or app, locked phone), start on layout 1 again
  const pathRef = useRef(path);
  pathRef.current = path;
  useEffect(() => {
    let away = false;
    const leave = () => {
      away = true;
    };
    const back = () => {
      if (!away) return;
      away = false;
      const was = getLayout();
      resetLayout();
      if (was !== "1" && pathRef.current !== "/") router.replace("/");
    };
    const onVis = () => (document.visibilityState === "hidden" ? leave() : back());
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        away = true;
        back();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", onShow);
    };
  }, [router]);

  // the phone browser bar follows the layout
  useEffect(() => {
    const color = BAR_COLOR[layout];
    if (!color) return;
    const metas = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
    const old = metas.map((m) => m.content);
    metas.forEach((m) => (m.content = color));
    return () => metas.forEach((m, i) => (m.content = old[i]));
  }, [layout]);

  if (layout === "2") {
    return (
      <RetroDesktop
        initialPath={path}
        onExit={() => switchLayout("1", () => path !== "/" && router.replace("/"))}
      />
    );
  }
  return (
    <>
      {children}
      {path === "/" && <LayoutSwitch />}
    </>
  );
}
