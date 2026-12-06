import { useEffect, useMemo, useRef, useState } from "react";
import { apps } from "../data/apps";
import type { AppId, WinState } from "../types/os";

export function useWindowManager(booting: boolean, onBeforeOpen?: () => void) {
  const [windows, setWindows] = useState<WinState[]>([
    { id: "welcome", x: 0, y: 0, z: 10, minimized: false, maximized: false, phase: "opening" },
  ]);
  const zRef = useRef(10);

  useEffect(() => {
    const motionTimer = window.setTimeout(
      () => setWindows((old) => old.map((win) => (win.phase === "opening" ? { ...win, phase: undefined } : win))),
      220,
    );
    return () => clearTimeout(motionTimer);
  }, []);

  useEffect(() => {
    const centerWelcome = () =>
      setWindows((old) =>
        old.map((win) =>
          win.id === "welcome" && win.x === 0 && win.y === 0
            ? {
                ...win,
                x: Math.max(8, (window.innerWidth - apps.welcome.width) / 2),
                y: Math.max(30, (window.innerHeight - 48 - apps.welcome.height) / 2),
              }
            : win,
        ),
      );
    centerWelcome();
  }, [booting]);

  const active = useMemo(
    () => windows.filter((win) => !win.minimized).sort((a, b) => b.z - a.z)[0]?.id,
    [windows],
  );

  const focus = (id: AppId) => {
    const z = ++zRef.current;
    setWindows((old) => old.map((win) => (win.id === id ? { ...win, z, minimized: false, phase: undefined } : win)));
  };

  const open = (id: AppId) => {
    onBeforeOpen?.();
    const existing = windows.find((win) => win.id === id);
    if (existing) {
      if (existing.minimized) {
        const z = ++zRef.current;
        setWindows((old) =>
          old.map((win) => (win.id === id ? { ...win, z, minimized: false, phase: "restoring" } : win)),
        );
        window.setTimeout(
          () =>
            setWindows((old) =>
              old.map((win) => (win.id === id && win.phase === "restoring" ? { ...win, phase: undefined } : win)),
            ),
          240,
        );
      } else {
        focus(id);
      }
      return;
    }
    const count = windows.length;
    const app = apps[id];
    const x = Math.max(
      8,
      Math.min(
        window.innerWidth - Math.min(app.width, window.innerWidth - 16),
        (window.innerWidth - app.width) / 2 + (count % 4) * 28,
      ),
    );
    const y = Math.max(
      16,
      Math.min(
        window.innerHeight - 58 - Math.min(app.height, window.innerHeight - 64),
        (window.innerHeight - 48 - app.height) / 2 + (count % 4) * 22,
      ),
    );
    setWindows((old) => [...old, { id, x, y, z: ++zRef.current, minimized: false, maximized: false, phase: "opening" }]);
    window.setTimeout(
      () =>
        setWindows((old) =>
          old.map((win) => (win.id === id && win.phase === "opening" ? { ...win, phase: undefined } : win)),
        ),
      220,
    );
  };

  const patchWindow = (id: AppId, patch: Partial<WinState>) =>
    setWindows((old) => old.map((win) => (win.id === id ? { ...win, ...patch } : win)));

  const minimizeWindow = (id: AppId) => {
    patchWindow(id, { phase: "minimizing" });
    window.setTimeout(() => patchWindow(id, { minimized: true, phase: undefined }), 240);
  };

  const closeWindow = (id: AppId) => {
    patchWindow(id, { phase: "closing" });
    window.setTimeout(() => setWindows((old) => old.filter((item) => item.id !== id)), 180);
  };

  const maximizeWindow = (id: AppId) => {
    const target = windows.find((win) => win.id === id);
    if (!target) return;
    const phase = target.maximized ? "restoring" : "maximizing";
    patchWindow(id, { maximized: !target.maximized, phase });
    window.setTimeout(
      () =>
        setWindows((old) =>
          old.map((win) => (win.id === id && win.phase === phase ? { ...win, phase: undefined } : win)),
        ),
      240,
    );
  };

  return {
    windows,
    active,
    focus,
    open,
    patchWindow,
    minimizeWindow,
    closeWindow,
    maximizeWindow,
  };
}
