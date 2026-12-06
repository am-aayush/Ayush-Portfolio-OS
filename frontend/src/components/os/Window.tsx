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
  portfolio: PortfolioPayload;
  open: (id: AppId) => void;
  focus: () => void;
  minimize: () => void;
  close: () => void;
  maximize: () => void;
  move: (x: number, y: number) => void;
  setDark: (value: boolean) => void;
}

export function Window({ win, active, portfolio, open, focus, minimize, close, maximize, move, setDark }: WindowProps) {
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
    work: <WorkApp projects={portfolio.projects} />,
    products: <ProductsApp products={portfolio.products} />,
    about: <AboutApp resumeUrl={portfolio.settings.resumeUrl} />,
    contact: <ContactApp />,
    terminal: <TerminalApp setDark={setDark} open={open} />,
    ideas: <IdeasApp />,
    bin: <BinApp />,
  };

  return (
    <section
      className={`os-window ${active ? "active" : "inactive"} ${win.maximized ? "maximized" : ""} ${win.phase ?? ""}`}
      onPointerDown={focus}
      style={
        win.maximized
          ? { zIndex: win.z }
          : {
              width: `min(${app.width}px, calc(100vw - 16px))`,
              height: `min(${app.height}px, calc(100vh - 64px))`,
              transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
              zIndex: win.z,
            }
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
          <strong>{app.title}</strong>
          <span>{app.route}</span>
        </div>
        <div className="window-controls">
          <button
            onClick={(e) => {
              e.stopPropagation();
              minimize();
            }}
            aria-label="Minimize"
          >
            —
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              maximize();
            }}
            aria-label="Maximize"
          >
            <span className="maximize-glyph" />
          </button>
          <button
            className="close"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      </header>
      <div className={`window-content app-${win.id}`}>{content[win.id]}</div>
    </section>
  );
}
