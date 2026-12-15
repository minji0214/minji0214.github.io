import { useEffect, useRef, useState } from "react";
import "./playground.css";
import "./arcade-room.css";
import "./photographic-game.css";
import { ClawWorld } from "./physics.mjs";

const projects = [
  {
    id: "web", name: "웹사이트", packetName: "웹사이트", icon: "▤", color: "#b9ec38",
    title: "인형뽑기 포트폴리오", tag: "Astro · React · Matter.js",
    preview: "인터랙티브 웹사이트", image: "/playground/arcade-room.png",
  },
  {
    id: "influencer", name: "AI 인플루언서", packetName: "AI 인플루언서", icon: "◎", color: "#70d8cc",
    title: "AI 인플루언서", tag: "Higgsfield",
    preview: "Higgsfield 영상", image: null,
  },
  {
    id: "office", name: "AI 에이전트 사무실", packetName: "AI 사무실", icon: "▦", color: "#a78bfa",
    title: "AI 에이전트 사무실", tag: "직접 만든 작업 공간",
    preview: "에이전트 작업 공간", image: "/playground/agent-office.webp",
  },
  {
    id: "assistant", name: "AI 비서 · 디스코드", packetName: "AI 비서", icon: "ϟ", color: "#ffba53",
    title: "나만의 AI 비서 · 디스코드 연동", tag: "Hermes · OpenClaw · Discord",
    preview: "나만의 AI 비서", image: "/playground/ai-assistant.webp",
  },
  {
    id: "slides", name: "AI로 PPT 만들기", packetName: "AI PPT", icon: "◴", color: "#ff83c5",
    title: "AI로 PPT 만들기", tag: "Gamma",
    preview: "직접 만든 발표자료", image: "/playground/ai-slides.webp",
  },
];
export default function Playground() {
  const [view, setView] = useState<"room" | "approaching" | "play">("room");
  const arrival = useRef<ReturnType<typeof setTimeout> | null>(null);
  const entrance = useRef<HTMLButtonElement>(null);
  const gameFocus = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ["/playground/cabinet-front.png", "/playground/prize-packets.png"].forEach(
      (src) => {
        const image = new Image();
        image.src = src;
      },
    );
  }, []);
  useEffect(
    () => () => {
      if (arrival.current) clearTimeout(arrival.current);
    },
    [],
  );
  useEffect(() => {
    if (view === "play") gameFocus.current?.focus({ preventScroll: true });
  }, [view]);
  function enter() {
    if (view !== "room") return;
    setView("approaching");
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 40
      : 1350;
    arrival.current = setTimeout(() => {
      setView("play");
      window.scrollTo(0, 0);
    }, duration);
  }
  function leave() {
    setView("room");
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      entrance.current?.focus({ preventScroll: true }),
    );
  }
  return (
    <div className={`immersive-arcade view-${view}`}>
      {view !== "play" ? (
        <section className="arcade-room" aria-label="어두운 방 안의 뽑기 기계">
          <div className="room-vignette" aria-hidden="true" />
          <div className="room-camera">
            <img
              className="room-photograph"
              src="/playground/arcade-room.png"
              alt="어두운 콘크리트 방에서 조명이 켜진 유리와 금속 뽑기 기계"
              width="1672"
              height="941"
              loading="eager"
              decoding="async"
            />
            <button
              ref={entrance}
              className="room-machine"
              onClick={enter}
              disabled={view !== "room"}
              aria-label="뽑기 기계에 다가가 게임 시작하기"
              aria-describedby="room-invitation"
            ></button>
          </div>
          <div className="room-invitation">
            <button
              className="invitation-trigger"
              id="room-invitation"
              onClick={enter}
              disabled={view !== "room"}
            >
              클릭하여 포트폴리오 보기
            </button>
          </div>
          <footer className="room-footer">
            <a href="/blog/">블로그</a>
          </footer>
        </section>
      ) : (
        <div className="room-game">
          <button ref={gameFocus} className="return-to-room" onClick={leave}>
            ← 방으로 돌아가기
          </button>
          <ArcadeGame />
        </div>
      )}
    </div>
  );
}
function ArcadeGame() {
  const [phase, setPhase] = useState("idle");
  const [collection, setCollection] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState(
    "방향키로 움직이고 작품을 뽑아보세요.",
  );
  const machineRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const gantryRef = useRef<HTMLDivElement>(null);
  const cableRef = useRef<HTMLDivElement>(null);
  const clawRef = useRef<HTMLDivElement>(null);
  const leftFinger = useRef<SVGPathElement>(null);
  const rightFinger = useRef<SVGPathElement>(null);
  const clawSvg = useRef<SVGSVGElement>(null);
  const prizeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const worldRef = useRef<ClawWorld | null>(null);
  const pausedRef = useRef(false);
  pausedRef.current = !!active;
  function grab() {
    if (!active) worldRef.current?.grab();
  }
  useEffect(() => {
    const machine = machineRef.current;
    const windowElement = windowRef.current;
    if (!machine || !windowElement) return;
    let frame = 0;
    let previous = 0;
    let accumulator = 0;
    const reset = () => {
      worldRef.current?.dispose();
      prizeRefs.current.forEach((element) => {
        if (element) element.style.display = "none";
      });
      const world = new ClawWorld(
        1000,
        700,
        (event: { type: string; phase?: string; project?: number }) => {
          if (event.type === "phase") setPhase(event.phase!);
          if (event.type === "slip")
            setAnnouncement("앗, 가장자리에 걸려 미끄러졌어요!");
          if (event.type === "miss")
            setAnnouncement(
              "아쉽게 놓쳤어요. 집게를 경품 가운데에 맞춰 다시 도전해보세요.",
            );
          if (event.type === "won") {
            const prize = projects[event.project!];
            setCollection((c) => (c.includes(prize.id) ? c : [...c, prize.id]));
            setAnnouncement(`${prize.name} 작품이 배출구에 도착했어요!`);
            setActive(prize.id);
          }
        },
        projects.length,
      );
      worldRef.current = world;
      setPhase("idle");
      accumulator = 0;
    };
    reset();
    const sizeScene = () => {
      machine.style.transform = `scale(${windowElement.clientWidth / 1000}, ${windowElement.clientHeight / 700})`;
    };
    const sceneObserver = new ResizeObserver(sizeScene);
    sceneObserver.observe(windowElement);
    sizeScene();
    const tick = (now: number) => {
      const world = worldRef.current!;
      accumulator += Math.min((now - (previous || now)) / 1000, 0.05);
      previous = now;
      if (!pausedRef.current) {
        while (accumulator >= 1 / 120) {
          world.step(1 / 120);
          accumulator -= 1 / 120;
        }
      } else accumulator = 0;
      if (gantryRef.current) gantryRef.current.style.left = `${world.x}px`;
      const r = world.radius;
      if (gantryRef.current) gantryRef.current.style.width = `${r * 4}px`;
      if (cableRef.current)
        cableRef.current.style.height = `${Math.max(0, world.y - r * 1.7 - 52)}px`;
      if (clawRef.current) {
        clawRef.current.style.width = `${r * 4}px`;
        clawRef.current.style.height = `${r * 4}px`;
      }
      clawSvg.current?.setAttribute(
        "viewBox",
        `${-r * 2} ${-r * 1.7} ${r * 4} ${r * 4}`,
      );
      const fingers = world.fingers();
      [leftFinger.current, rightFinger.current].forEach((path, side) => {
        const segments = fingers.slice(side * 3, side * 3 + 3);
        if (!segments.length) return;
        const first = segments[0].a;
        path?.setAttribute(
          "d",
          `M ${first.x - world.x} ${first.y - world.y} ` +
            segments
              .map(
                (segment) =>
                  `L ${segment.b.x - world.x} ${segment.b.y - world.y}`,
              )
              .join(" "),
        );
        path?.setAttribute("stroke-width", `${r * 0.15}`);
      });
      world.bodies.forEach(
        (body: {
          id: number;
          x: number;
          y: number;
          r: number;
          angle: number;
          removed: boolean;
        }) => {
          const element = prizeRefs.current[body.id];
          if (!element) return;
          element.style.display = body.removed ? "none" : "block";
          element.style.width = `${body.r * 2}px`;
          element.style.transform = `translate(${body.x - body.r}px, ${body.y - body.r}px) rotate(${body.angle}rad)`;
        },
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sceneObserver.disconnect();
      worldRef.current?.dispose();
    };
  }, []);
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (active || e.target instanceof HTMLAnchorElement) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        worldRef.current?.steer(e.key === "ArrowLeft" ? -1 : 1);
      }
      if (
        e.code === "Space" &&
        (!(e.target instanceof HTMLButtonElement) ||
          e.target.classList.contains("grab"))
      ) {
        e.preventDefault();
        if (!e.repeat) grab();
      }
    };
    const keyup = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight")
        worldRef.current?.steer(0);
      if (e.code === "Space") {
        e.preventDefault();
        worldRef.current?.release();
      }
    };
    const stop = () => {
      worldRef.current?.steer(0);
      worldRef.current?.release();
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", stop);
    };
  }, [active]);
  const project = projects.find((p) => p.id === active);
  return (
    <main className="arcade photo-game">
      <div className="photo-cabinet-stage">
        <img
          className="cabinet-background"
          src="/playground/cabinet-front.png"
          width="1086"
          height="1448"
          alt="따뜻한 조명이 켜진 금속과 유리 뽑기 기계"
          loading="eager"
          decoding="async"
        />
        <ul className="photo-prize-guide" aria-label="뽑아서 볼 수 있는 작품">
          {projects.map((item) => (
            <li key={item.id}>
              <span className={`prize-key prize-key-${item.id}`} />
              <span>
                <strong>{item.name}</strong>
                <small>{item.preview}</small>
              </span>
            </li>
          ))}
        </ul>
        <div className="photo-glass-window" ref={windowRef}>
          <section
            ref={machineRef}
            className={`machine physics-machine ${phase}`}
            aria-label="포트폴리오 인형뽑기 유리창"
          >
            <div className="rail" />
            <div className="gantry" ref={gantryRef}>
              <div className="motor" />
              <div className="cable" ref={cableRef} />
              <div className="claw" ref={clawRef}>
                <svg
                  ref={clawSvg}
                  viewBox="-120 -102 240 240"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="metal">
                      <stop stopColor="#7c7b8d" />
                      <stop offset=".28" stopColor="white" />
                      <stop offset=".5" stopColor="#b7b2c7" />
                      <stop offset=".72" stopColor="white" />
                      <stop offset="1" stopColor="#777483" />
                    </linearGradient>
                  </defs>
                  <path
                    ref={leftFinger}
                    className="physical-finger"
                    d=""
                    fill="none"
                    stroke="url(#metal)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={rightFinger}
                    className="physical-finger"
                    d=""
                    fill="none"
                    stroke="url(#metal)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <div className="prizes" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  className="prize"
                  key={i}
                  ref={(element) => {
                    prizeRefs.current[i] = element;
                  }}
                >
                  <Packet project={projects[i % projects.length]} />
                </div>
              ))}
            </div>
          </section>
          <div className="photo-glass-reflection" aria-hidden="true" />
        </div>
        <div className="controls cabinet-deck">
          <span className="deck-screw screw-tl" aria-hidden="true" />
          <span className="deck-screw screw-tr" aria-hidden="true" />
          <span className="deck-screw screw-bl" aria-hidden="true" />
          <span className="deck-screw screw-br" aria-hidden="true" />
          <div className="joystick-station">
            <Joystick
              enabled={["idle", "lowering"].includes(phase)}
              onSteer={(direction) => worldRef.current?.steer(direction)}
            />
            <span className="deck-label">MOVE</span>
          </div>
          <div className="drop-station">
            <div className="button-socket">
              <button
                className={`grab arcade-drop ${phase === "lowering" ? "pressed" : ""}`}
                disabled={!["idle", "lowering"].includes(phase)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  grab();
                }}
                onPointerUp={() => worldRef.current?.release()}
                onPointerCancel={() => worldRef.current?.release()}
                onLostPointerCapture={() => worldRef.current?.release()}
                onClick={(e) => {
                  if (e.detail === 0) {
                    if (worldRef.current?.phase === "lowering")
                      worldRef.current.release();
                    else grab();
                  }
                }}
                aria-label="길게 눌러 집게 내리기, 놓아서 집기"
                aria-pressed={phase === "lowering"}
              >
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    d="M24 5v13m-5 0h10M21 20 10 31l2 9 7-5m8-15 11 11-2 9-7-5M24 21v13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <strong>{phase === "lowering" ? "GRAB" : "DROP"}</strong>
              </button>
            </div>
            <span className="deck-label">
              {phase === "lowering"
                ? "손을 떼면 집어요"
                : ["idle"].includes(phase)
                  ? "꾹 눌러 내려요"
                  : "집게가 움직이는 중"}
            </span>
          </div>
          <div className="deck-console">
            <div className="score-bezel">
              <span className="score-caption">COLLECTED</span>
              <span className="counter">
                {String(collection.length).padStart(2, "0")}
                <span> / {String(projects.length).padStart(2, "0")}</span>
              </span>
            </div>
          </div>
          <span className="deck-instructions">
            손잡이를 밀어 이동 · 버튼을 놓으면 집기{" "}
            <span>키보드 ← → / SPACE</span>
          </span>
        </div>
        <div className="photo-help" aria-live="polite">
          {phase === "idle"
            ? "손잡이로 위치를 맞추고, 버튼을 길게 눌러 내려보세요."
            : phase === "lowering"
              ? "원하는 깊이에서 버튼을 놓으면 집게가 닫혀요."
              : "집게가 움직이고 있어요."}
        </div>
      </div>
      <aside className="collection" aria-label="작품 바로 보기">
        <h3>작품 바로 보기</h3>
        {projects.map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p.id)}
            aria-label={`${p.name} 보기${collection.includes(p.id) ? " · 뽑기 성공" : ""}`}
            className={collection.includes(p.id) ? "collected" : ""}
          >
            <span style={{ color: p.color }}>{p.icon}</span>
            <small>{p.name}</small>
          </button>
        ))}
        <p>뽑지 않아도 볼 수 있어요</p>
      </aside>

      <p role="status" className="sr-only">
        {announcement}
      </p>
      {project && (
        <ProjectDialog project={project} onClose={() => setActive(null)} />
      )}
    </main>
  );
}
function Joystick({
  enabled,
  onSteer,
}: {
  enabled: boolean;
  onSteer: (direction: number) => void;
}) {
  const [tilt, setTilt] = useState(0);
  const handleRef = useRef<HTMLDivElement>(null);
  const steerRef = useRef(onSteer);
  steerRef.current = onSteer;
  const reset = () => {
    setTilt(0);
    steerRef.current(0);
  };
  useEffect(() => {
    if (!enabled) reset();
  }, [enabled]);
  useEffect(() => {
    const stop = () => reset();
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      steerRef.current(0);
    };
  }, []);
  function drag(clientX: number) {
    const rect = handleRef.current!.getBoundingClientRect();
    const value = Math.max(
      -1,
      Math.min(1, (clientX - rect.left - rect.width / 2) / (rect.width * 0.3)),
    );
    setTilt(value);
    steerRef.current(Math.abs(value) < 0.12 ? 0 : value);
  }
  return (
    <div
      ref={handleRef}
      className={`joystick ${!enabled ? "is-disabled" : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="집게 이동 조이스틱"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(tilt * 100)}
      aria-valuetext={
        tilt < -0.12 ? "왼쪽 이동" : tilt > 0.12 ? "오른쪽 이동" : "중립"
      }
      aria-disabled={!enabled}
      style={
        {
          "--stick-x": `${tilt * 25}px`,
          "--stick-lean": `${tilt * 18}deg`,
        } as React.CSSProperties
      }
      onPointerDown={(e) => {
        if (!enabled) return;
        e.preventDefault();
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag(e.clientX);
      }}
      onPointerMove={(e) => {
        if (enabled && e.currentTarget.hasPointerCapture(e.pointerId))
          drag(e.clientX);
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      onBlur={reset}
      onKeyDown={(e) => {
        if (!enabled || !["ArrowLeft", "ArrowRight", "Home"].includes(e.key))
          return;
        e.preventDefault();
        e.stopPropagation();
        const direction = e.key === "Home" ? 0 : e.key === "ArrowLeft" ? -1 : 1;
        setTilt(direction);
        steerRef.current(direction);
      }}
      onKeyUp={(e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          reset();
        }
      }}
    >
      <span className="joystick-direction left-mark" aria-hidden="true">
        ◂
      </span>
      <span className="joystick-direction right-mark" aria-hidden="true">
        ▸
      </span>
      <span className="joystick-base" aria-hidden="true" />
      <span className="joystick-boot" aria-hidden="true" />
      <span className="joystick-shaft" aria-hidden="true" />
      <span className="joystick-ball" aria-hidden="true" />
    </div>
  );
}
function Packet({ project }: { project: (typeof projects)[number] }) {
  return (
    <div
      className={`photo-packet photo-packet-${project.id}`}
      role="img"
      aria-label={project.name}
    >
      <span className="packet-name">
        {project.packetName}
      </span>
    </div>
  );
}

function ProjectDialog({
  project,
  onClose,
}: {
  project: (typeof projects)[number];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    dialog.current?.showModal();
    return () => previous?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="project-dialog portfolio-viewer"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="project-title"
    >
      <header className="portfolio-viewer-header">
        <div>
          <h2 id="project-title">{project.title}</h2>
          <span className="portfolio-tools">{project.tag}</span>
        </div>
        <button className="close" onClick={onClose} aria-label="작품 닫기">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
      </header>
      <div className="portfolio-viewer-stage">
      {project.image && (
        <img className="portfolio-result-image" src={project.image} alt={`${project.title} 실제 제작 화면`} />
      )}
      {project.id === "influencer" && (
        <figure className="influencer-preview">
          <video controls playsInline preload="metadata" aria-label="Higgsfield로 제작한 AI 인플루언서 영상">
            <source src="/playground/ai-influencer.mp4#t=4" type="video/mp4" />
            영상을 재생할 수 없는 브라우저예요.
          </video>
          <figcaption>AI 생성 인물 · 제작 도구 Higgsfield</figcaption>
        </figure>
      )}
      </div>
      <footer className="portfolio-viewer-footer">
        <span>직접 만든 결과물</span>
        <button className="back-to-machine" onClick={onClose}>다른 작품 보기</button>
      </footer>
    </dialog>
  );
}
