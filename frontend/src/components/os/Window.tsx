import { PointerEvent as ReactPointerEvent, ReactNode, useRef } from "react";
import { apps } from "../../data/apps";
import type { AppId, WinState } from "../../types/os";
import type { PortfolioPayload } from "../../types/portfolio";
import { AboutApp } from "../apps/AboutApp";
import { BinApp } from "../apps/BinApp";
import { ContactApp } from "../apps/ContactApp";
import { IdeasApp } from "../apps/IdeasApp";
import { ProductsApp } from "../apps/ProductsApp";
import { TerminalApp } from "../apps/TerminalApp";
import { WelcomeApp } from "../apps/WelcomeApp";
import { WorkApp } from "../apps/WorkApp";
import { AppIcon } from "../shared/AppIcon";

interface WindowProps {
  win: WinState;
  active: boolean;
  portfolio: PortfolioPayload | null;
  portfolioLoading: boolean;
  portfolioError: string | null;
  onRetryPortfolio: () => void;
  open: (id: AppId) => void;
  focus: () => void;
  minimize: () => void;
  close: () => void;
  maximize: () => void;
  move: (x: number, y: number) => void;
  setDark: (value: boolean) => void;
  selectedProjectSlug?: string | null;
  onSelectProject?: (slug: string | null) => void;
}

export function Window({
  win,
  active,
  portfolio,
  portfolioLoading,
  portfolioError,
  onRetryPortfolio,
  open,
  focus,
  minimize,
  close,
  maximize,
  move,
  setDark,
  selectedProjectSlug = null,
  onSelectProject,
}: WindowProps) {
  const app = apps[win.id];
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const pointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button") || win.maximized || window.matchMedia("(max-width: 767px)").matches) {
      return;
    }
    focus();
    drag.current = { px: event.clientX, py: event.clientY, x: win.x, y: win.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const pointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const maxX = Math.max(0, window.innerWidth - Math.min(app.width, window.innerWidth - 16));
    const maxY = Math.max(0, window.innerHeight - 58 - 40);
    move(
      Math.min(maxX, Math.max(0, drag.current.x + event.clientX - drag.current.px)),
      Math.min(maxY, Math.max(0, drag.current.y + event.clientY - drag.current.py)),
    );
  };

  const content: Record<AppId, ReactNode> = {
    welcome: <WelcomeApp open={open} />,
    work: (
      <WorkApp
        projects={portfolio?.projects ?? []}
        loading={portfolioLoading}
        error={portfolioError}
        onRetry={onRetryPortfolio}
        selectedSlug={selectedProjectSlug}
        onSelectSlug={onSelectProject}
      />
    ),
    products: (
      <ProductsApp
        products={portfolio?.products ?? []}
        loading={portfolioLoading}
        error={portfolioError}
        onRetry={onRetryPortfolio}
      />
    ),
    about: <AboutApp resumeUrl={portfolio?.settings.resumeUrl} />,
    contact: <ContactApp />,
    terminal: (
      <TerminalApp
        setDark={setDark}
        open={open}
        projects={portfolio?.projects ?? []}
        products={portfolio?.products ?? []}
      />
    ),
    ideas: <IdeasApp />,
    bin: <BinApp />,
  };

  const selectedProject =
    win.id === "work" && selectedProjectSlug
      ? portfolio?.projects.find((p) => p.slug === selectedProjectSlug)
      : undefined;

  return (
    <section
      className={`os-window ${active ? "active" : "inactive"} ${win.maximized ? "maximized" : ""} ${win.phase ?? ""}`}
      onPointerDown={focus}
      style={
        (win.maximized
          ? { zIndex: win.z, "--dock-dx": `${win.dockDx ?? 0}px` }
          : {
              width: `min(${app.width}px, calc(100vw - 16px))`,
              height: `min(${app.height}px, calc(100vh - 64px))`,
              transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
              zIndex: win.z,
              "--dock-dx": `${win.dockDx ?? 0}px`,
            }) as unknown as React.CSSProperties
      }
    >
      <header
        className="titlebar"
        onDoubleClick={maximize}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <AppIcon app={win.id} />
        <div className="title-copy">
          <strong>{selectedProject ? `${app.title} — ${selectedProject.name}` : app.title}</strong>
          <span>{selectedProject ? `${app.route}${selectedProject.slug}` : app.route}</span>
        </div>
        <div className="window-controls">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              minimize();
            }}
            aria-label="Minimize"
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <line x1="1.5" y1="6" x2="10.5" y2="6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              maximize();
            }}
            aria-label={win.maximized ? "Restore" : "Maximize"}
          >
            {win.maximized ? (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <rect x="2" y="3.5" width="6.5" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.25" />
                <path d="M4 3.5V2.5A1 1 0 0 1 5 1.5h4.5a1 1 0 0 1 1 1V7a1 1 0 0 1-1 1h-1" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="8" height="8" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="close"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            aria-label="Close"
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.2 2.2l7.6 7.6M9.8 2.2l-7.6 7.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>
      <div className={`window-content app-${win.id}`}>{content[win.id]}</div>
    </section>
  );
}
