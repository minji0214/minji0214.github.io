import { useEffect, useRef, useState } from "react";
import "./playground.css";
import "./arcade-room.css";
import "./photographic-game.css";
import { ClawWorld } from "./physics.mjs";

const projects = [
  {
    id: "web",
    name: "웹사이트",
    icon: "▤",
    color: "#b9ec38",
    title: "이 화면도 하나의 작품이에요",
    description:
      "Astro와 React로 만든 인터랙티브 포트폴리오. 집게를 움직여 작품을 뽑고, 나만의 선반에 모아보세요.",
    tag: "지금 보고 있는 웹사이트",
  },
  {
    id: "slides",
    name: "PPT",
    icon: "◴",
    color: "#ff83c5",
    title: "생각을 한 장씩 펼쳐보기",
    description:
      "메모에서 발표자료까지, AI와 함께 만드는 과정을 담을 공간이에요. 아래는 슬라이드 체험용 샘플입니다.",
    tag: "체험용 샘플",
  },
  {
    id: "game",
    name: "게임",
    icon: "✚",
    color: "#a78bfa",
    title: "10초, 별을 잡아봐!",
    description:
      "움직이는 별을 눌러 점수를 모아보세요. 시작 버튼을 누르면 10초 동안 플레이할 수 있어요.",
    tag: "플레이 가능한 미니 게임",
  },
  {
    id: "auto",
    name: "자동화",
    icon: "ϟ",
    color: "#ffba53",
    title: "아침에 도착하는 작은 브리핑",
    description:
      "관심 주제 수집 → 요약 → 아침 브리핑. 실제 서비스를 연결하기 전, 결과가 어떻게 만들어지는지 보는 데모예요.",
    tag: "자동화 흐름 데모",
  },
  {
    id: "influencer",
    name: "AI 인플루언서",
    icon: "◎",
    color: "#70d8cc",
    title: "Higgsfield로 만든 AI 인플루언서",
    description: "직접 제작한 AI 인플루언서 영상이에요. 실제 게시한 결과물을 화면 녹화로 담았어요.",
    tag: "직접 제작한 영상 · Higgsfield",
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
            <p className="room-work-types">
              AI로 만든 웹사이트 · 발표자료 · 게임 · 자동화 · AI 인플루언서
            </p>
            <button
              className="invitation-trigger"
              id="room-invitation"
              onClick={enter}
              disabled={view !== "room"}
            >
              궁금한 포트폴리오를 뽑아보세요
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
          {projects.map((item, index) => (
            <li key={item.id}>
              <span className={`prize-key prize-key-${item.id}`} />
              <span>
                <strong>{item.name === "PPT" ? "발표자료" : item.name}</strong>
                <small>
                  {
                    [
                      "포트폴리오 사이트",
                      "AI 활용 슬라이드",
                      "10초 별잡기",
                      "아침 뉴스 브리핑",
                      "Higgsfield 영상",
                    ][index]
                  }
                </small>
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
      <aside className="collection">
        <h3>✦ 뽑은 작품 ✦</h3>
        {projects.map((p) => (
          <button
            key={p.id}
            disabled={!collection.includes(p.id)}
            onClick={() => setActive(p.id)}
            aria-label={`${p.name}${collection.includes(p.id) ? " 다시 보기" : " 아직 뽑지 않음"}`}
            className={collection.includes(p.id) ? "collected" : ""}
          >
            {collection.includes(p.id) ? (
              <>
                <span style={{ color: p.color }}>{p.icon}</span>
                <small>{p.name}</small>
              </>
            ) : (
              <span className="unknown">?</span>
            )}
          </button>
        ))}
        <p>눌러서 다시 보기</p>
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
        {project.name === "PPT" ? "발표자료" : project.name}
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
  const [slide, setSlide] = useState(0);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [star, setStar] = useState({ x: 50, y: 50 });
  const [step, setStep] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    dialog.current?.showModal();
    return () => previous?.focus();
  }, []);
  useEffect(() => {
    if (!seconds) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="project-title"
    >
      <button className="close" onClick={onClose} aria-label="작품 닫기">
        ×
      </button>
      <span className="project-tag">{project.tag}</span>
      <h2 id="project-title">{project.title}</h2>
      <p>{project.description}</p>
      {project.id === "web" && (
        <div className="web-preview">
          <span>minji’s little corner of the internet</span>
          <strong>
            만들고, 실험하고,
            <br />
            기록합니다.
          </strong>
          <a href="/blog/">민지의 블로그 열기 ↗</a>
        </div>
      )}
      {project.id === "slides" && (
        <>
          <div className="slide-preview">
            <small>AI와 함께 만드는 일상 — {slide + 1} / 3</small>
            <h3>
              {
                [
                  "빈 화면에서 시작해도 괜찮아요.",
                  "하고 싶은 일을 말해보세요.",
                  "작은 결과물 하나부터.",
                ][slide]
              }
            </h3>
            <span>
              {
                [
                  "생각 한 줄이 첫 번째 재료가 됩니다.",
                  "목적과 자료, 원하는 모양을 함께 전달해요.",
                  "직접 써보고 고치면서 내 것으로 만들어요.",
                ][slide]
              }
            </span>
          </div>
          <div className="demo-actions">
            <button
              disabled={slide === 0}
              onClick={() => setSlide((s) => s - 1)}
            >
              이전 장
            </button>
            <button
              disabled={slide === 2}
              onClick={() => setSlide((s) => s + 1)}
            >
              다음 장
            </button>
          </div>
        </>
      )}
      {project.id === "game" && (
        <>
          <div className="game-score">
            <strong>{score}점</strong>
            <span>
              {seconds
                ? `${seconds}초 남음`
                : started.current
                  ? "끝! 다시 도전해볼까요?"
                  : "준비됐나요?"}
            </span>
            <button
              disabled={seconds > 0}
              onClick={() => {
                started.current = true;
                setScore(0);
                setSeconds(10);
              }}
            >
              시작
            </button>
          </div>
          <div className="mini-game">
            {seconds > 0 ? (
              <button
                aria-label="별 잡기"
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
                onClick={() => {
                  setScore((s) => s + 1);
                  setStar({
                    x: 12 + Math.random() * 76,
                    y: 15 + Math.random() * 70,
                  });
                }}
              >
                ★
              </button>
            ) : (
              <span>
                {started.current
                  ? `별 ${score}개를 잡았어요!`
                  : "시작을 누르고 별을 잡아보세요 ✦"}
              </span>
            )}
          </div>
        </>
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
      {project.id === "auto" && (
        <>
          <div className="automation-steps">
            {["관심 소식 수집", "핵심 내용 요약", "브리핑 완성"].map(
              (label, i) => (
                <span className={step > i ? "done" : ""} key={label}>
                  {step > i ? "✓" : "○"} {label}
                </span>
              ),
            )}
          </div>
          {step === 3 ? (
            <div className="briefing">
              <small>브리핑 예시 · 실제 최신 뉴스가 아닙니다</small>
              <h3>좋은 아침이에요, 민지님 ☀</h3>
              <p>오늘의 관심 주제: AI와 웹 디자인</p>
              <ul>
                <li>직접 조작하는 인터페이스에서 발견하는 재미</li>
                <li>반복 작업을 작은 단계로 나누는 방법</li>
                <li>이번 주에 만들어볼 작은 실험 하나</li>
              </ul>
            </div>
          ) : (
            <button
              className="demo-run"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
            >
              {step === 0 ? "데모 시작하기" : "다음 단계 실행하기"}
            </button>
          )}
        </>
      )}
      <button className="back-to-machine" onClick={onClose}>
        다른 작품도 뽑아보기 ↗
      </button>
    </dialog>
  );
}
