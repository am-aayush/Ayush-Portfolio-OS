import { Fragment, useEffect, useState } from "react";
import { CommandPalette } from "./components/os/CommandPalette";
import { MobileDock } from "./components/os/MobileDock";
import { StartMenu } from "./components/os/StartMenu";
import { Taskbar } from "./components/os/Taskbar";
import { Window } from "./components/os/Window";
import { AppIcon } from "./components/shared/AppIcon";
import { SimpleView } from "./components/views/SimpleView";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useTheme } from "./hooks/useTheme";
import { useWindowManager } from "./hooks/useWindowManager";

export default function App() {
  const [booting, setBooting] = useState(true);
  const { dark, setDark } = useTheme();
  const [simple, setSimple] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState(false);
  const portfolio = usePortfolioData();

  const { windows, active, focus, open, patchWindow, minimizeWindow, closeWindow, maximizeWindow } = useWindowManager(
    booting,
    () => {
      setStartOpen(false);
      setPalette(false);
    },
  );

  useEffect(() => {
    const bootTimer = window.setTimeout(() => setBooting(false), 1400);
    const toastTimer = window.setTimeout(() => setToast(true), 2400);
    return () => {
      clearTimeout(bootTimer);
      clearTimeout(toastTimer);
    };
  }, []);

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

  if (simple) return <SimpleView setDesktop={() => setSimple(false)} portfolio={portfolio} />;

  const stickyLines = portfolio.settings.stickyNoteText.split("\n");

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
        <span>
          {stickyLines.map((line, idx) => (
            <Fragment key={idx}>
              {idx > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </span>
        <small>AYUSH'S NOTE</small>
      </button>
      {windows
        .filter((win) => !win.minimized)
        .map((win) => (
          <Window
            key={win.id}
            win={win}
            active={active === win.id}
            portfolio={portfolio}
            open={open}
            focus={() => focus(win.id)}
            minimize={() => minimizeWindow(win.id)}
            close={() => closeWindow(win.id)}
            maximize={() => maximizeWindow(win.id)}
            move={(x, y) => patchWindow(win.id, { x, y })}
            setDark={setDark}
          />
        ))}
      {toast && (
        <aside className="project-toast">
          <button className="toast-close" onClick={() => setToast(false)} aria-label="Dismiss">×</button>
          <div className="toast-person"><span>AM</span><b>Ayush Maurya</b></div>
          <h3>{portfolio.settings.toastTitle}</h3>
          <p>{portfolio.settings.toastSubtitle}</p>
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
      {startOpen && <StartMenu open={open} close={() => setStartOpen(false)} simple={() => setSimple(true)} />}
      {palette && <CommandPalette open={open} close={() => setPalette(false)} />}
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
        openToWork={portfolio.settings.openToWork}
      />
      <MobileDock active={active} open={open} dark={dark} setDark={setDark} simple={() => setSimple(true)} />
      {booting && (
        <button className="boot-screen" onClick={() => setBooting(false)}>
          <div className="boot-logo"><span>Ayush</span> OS.</div>
          <div className="boot-loader"><i /></div>
          <small>Starting your workspace</small>
        </button>
      )}
    </div>
  );
}
