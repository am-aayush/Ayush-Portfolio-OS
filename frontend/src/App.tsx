import { Fragment, useEffect, useState } from "react";
import { CommandPalette } from "./components/os/CommandPalette";
import { MobileDock } from "./components/os/MobileDock";
import { StartMenu } from "./components/os/StartMenu";
import { Taskbar } from "./components/os/Taskbar";
import { Window } from "./components/os/Window";
import { AppIcon } from "./components/shared/AppIcon";
import { SimpleView } from "./components/views/SimpleView";
import { PROFILE } from "./data/profile";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useTheme } from "./hooks/useTheme";
import { useWindowManager } from "./hooks/useWindowManager";
import { trackEvent } from "./services/analytics";

export default function App() {
  const [bootTimerDone, setBootTimerDone] = useState(false);
  const { dark, setDark } = useTheme();
  const [simple, setSimple] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState(false);
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string | null>(null);
  const { data: portfolio, loading: portfolioLoading, error: portfolioError, refetch } = usePortfolioData();

  const booting = !bootTimerDone || portfolioLoading;

  const { windows, active, focus, open, patchWindow, minimizeWindow, closeWindow, maximizeWindow } = useWindowManager(
    booting,
    () => {
      setStartOpen(false);
      setPalette(false);
    },
  );

  useEffect(() => {
    trackEvent("page_view", "/");
    const bootTimer = window.setTimeout(() => setBootTimerDone(true), 1400);
    return () => clearTimeout(bootTimer);
  }, []);

  useEffect(() => {
    if (!bootTimerDone) return;
    const toastTimer = window.setTimeout(() => setToast(true), 1000);
    return () => clearTimeout(toastTimer);
  }, [bootTimerDone]);

  const openProject = (slug: string) => {
    setSelectedProjectSlug(slug);
    open("work");
  };

  useEffect(() => {
    if (!active) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!window.matchMedia("(max-width: 767px)").matches) return;
      const target = e.target as Element | null;
      if (!target) return;
      if (
        target.closest(".os-window") ||
        target.closest(".mobile-dock") ||
        target.closest(".mobile-simple-view") ||
        target.closest(".start-menu") ||
        target.closest(".command-palette")
      ) {
        return;
      }
      closeWindow(active);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [active, closeWindow]);

  useKeyboardShortcuts({
    palette,
    startOpen,
    openPalette: () => {
      setPalette(true);
      setStartOpen(false);
    },
    closePalette: () => setPalette(false),
    closeStart: () => setStartOpen(false),
  });

  if (simple) {
    return (
      <SimpleView
        setDesktop={() => setSimple(false)}
        portfolio={portfolio}
        loading={portfolioLoading}
        error={portfolioError}
        onRetry={refetch}
      />
    );
  }

  const stickyLines = portfolio?.settings.stickyNoteText.split("\n") ?? [];

  return (
    <div className={`desktop ${dark ? "dark-desktop" : ""}`}>
      <div className="wallpaper-mesh" />
      <div className="desktop-icons">
        <button onDoubleClick={() => open("ideas")} onClick={() => open("ideas")}>
          <AppIcon app="ideas" size="large" />
          <span>ideas.txt</span>
        </button>
        <button onDoubleClick={() => open("bin")} onClick={() => open("bin")}>
          <AppIcon app="bin" size="large" />
          <span>Recycle Bin</span>
        </button>
      </div>
      <button className="sticky-note" onClick={() => open("ideas")}>
        {portfolio ? (
          <span>
            {stickyLines.map((line, idx) => (
              <Fragment key={idx}>
                {idx > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </span>
        ) : (
          <span className="flex flex-col gap-2 w-full py-1" aria-label="Loading note">
            <span className="block h-3 w-4/5 rounded bg-current opacity-15 animate-pulse" />
            <span className="block h-3 w-3/5 rounded bg-current opacity-15 animate-pulse" />
          </span>
        )}
        <small>{PROFILE.identity.stickyNoteLabel}</small>
      </button>
      {windows
        .filter((win) => !win.minimized)
        .map((win) => (
          <Window
            key={win.id}
            win={win}
            active={active === win.id}
            portfolio={portfolio}
            portfolioLoading={portfolioLoading}
            portfolioError={portfolioError}
            onRetryPortfolio={refetch}
            open={open}
            focus={() => focus(win.id)}
            minimize={() => minimizeWindow(win.id)}
            close={() => closeWindow(win.id)}
            maximize={() => maximizeWindow(win.id)}
            move={(x, y) => patchWindow(win.id, { x, y })}
            setDark={setDark}
            selectedProjectSlug={selectedProjectSlug}
            onSelectProject={setSelectedProjectSlug}
          />
        ))}
      {toast && (
        <aside className="project-toast">
          <button className="toast-close" onClick={() => setToast(false)} aria-label="Dismiss">×</button>
          <div className="toast-person">
            <span aria-hidden="true">
              <img src="/favicon.png" alt="" width={20} height={20} decoding="async" className="w-full h-full object-cover rounded-[4px]" />
            </span>
            <b>{PROFILE.identity.fullName}</b>
          </div>
          {portfolio ? (
            <>
              <h3>{portfolio.settings.toastTitle}</h3>
              <p>{portfolio.settings.toastSubtitle}</p>
            </>
          ) : (
            <div className="space-y-2 my-2" aria-label="Loading availability status">
              <div className="h-4 w-3/4 rounded bg-[var(--line)] animate-pulse" />
              <div className="h-3 w-full rounded bg-[var(--line)] animate-pulse" />
              <div className="h-3 w-5/6 rounded bg-[var(--line)] animate-pulse" />
            </div>
          )}
          <button
            className="primary"
            onClick={() => {
              open("contact");
              setToast(false);
            }}
          >
            Start a project
          </button>
        </aside>
      )}
      <StartMenu
        isOpen={startOpen}
        open={(id) => {
          if (id === "work") setSelectedProjectSlug(null);
          open(id);
        }}
        openProject={openProject}
        close={() => setStartOpen(false)}
        simple={() => setSimple(true)}
        portfolio={portfolio}
      />
      {palette && (
        <CommandPalette
          open={(id) => {
            if (id === "work") setSelectedProjectSlug(null);
            open(id);
          }}
          openProject={openProject}
          close={() => setPalette(false)}
          portfolio={portfolio}
        />
      )}
      <Taskbar
        windows={windows}
        active={active}
        open={open}
        startOpen={startOpen}
        setStartOpen={setStartOpen}
        showSearch={() => {
          setPalette(true);
          setStartOpen(false);
        }}
        dark={dark}
        setDark={setDark}
        openToWork={portfolio?.settings.openToWork ?? false}
      />
      <MobileDock active={active} open={open} dark={dark} setDark={setDark} simple={() => setSimple(true)} />
      {booting && (
        <button className="boot-screen" onClick={() => setBootTimerDone(true)}>
          <div className="boot-logo"><span>{PROFILE.identity.osFirstWord}</span> {PROFILE.identity.osSecondWord}</div>
          <div className="boot-loader"><i /></div>
          <small>{portfolioLoading ? "Loading workspace data..." : "Starting your workspace"}</small>
        </button>
      )}
    </div>
  );
}
