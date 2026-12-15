import Matter from "matter-js";
const { Engine, Bodies, Body, Composite, Query } = Matter;
// Matter.js resolves all prize/finger contacts. No target selection, prize
// attachment, position snapping, artificial grip or success RNG is used.
export class ClawWorld {
  constructor(width, height, onEvent = () => {}, projectCount = 4) {
    this.projectCount = Math.max(1, Math.floor(projectCount) || 4);
    this.width = width;
    this.height = height;
    this.onEvent = onEvent;
    this.radius = Math.max(29, Math.min(60, width * 0.045));
    this.floor = height - 86;
    this.chuteX = width * 0.23;
    this.chuteTop = this.floor - this.radius * 2.8;
    this.homeY = Math.min(215, height * 0.3);
    this.x = width * 0.55;
    this.targetX = this.x;
    this.y = this.homeY;
    this.open = 1;
    this.phase = "idle";
    this.elapsed = 0;
    this.direction = 0;
    this.attemptWon = false;
    this.deliveryCandidates = new Set();
    this.engine = Engine.create({
      positionIterations: 12,
      velocityIterations: 12,
      constraintIterations: 4,
      enableSleeping: false,
    });
    this.engine.gravity.y = 1;
    this.engine.gravity.scale = 0.001;
    const wall = { isStatic: true, friction: 0.75, restitution: 0.08 };
    Composite.add(this.engine.world, [
      Bodies.rectangle(this.width / 2, -35, this.width + 100, 70, wall),
      Bodies.rectangle(-30, this.height / 2, 60, this.height * 3, wall),
      Bodies.rectangle(
        this.width + 30,
        this.height / 2,
        60,
        this.height * 3,
        wall,
      ),
      Bodies.rectangle(
        (this.chuteX + this.width) / 2,
        this.floor + 40,
        this.width - this.chuteX,
        80,
        wall,
      ),
      Bodies.rectangle(
        this.chuteX,
        (this.chuteTop + this.height + 200) / 2,
        8,
        this.height + 200 - this.chuteTop,
        wall,
      ),
    ]);
    const columns = Math.max(
      3,
      Math.floor((width * 0.68) / (this.radius * 2.12)),
    );
    this.bodies = Array.from({ length: width < 600 ? 10 : 16 }, (_, i) => {
      const r = this.radius;
      const x = this.chuteX + r * 1.35 + (i % columns) * r * 2.12;
      const y = this.floor - r * 1.05 - Math.floor(i / columns) * r * 2.1 - 25;
      const rigid = Bodies.rectangle(x, y, r * 2, r * 1.85, {
        chamfer: { radius: r * 0.22 },
        density: 0.0018,
        friction: 0.85,
        frictionStatic: 1.1,
        frictionAir: 0.012,
        restitution: 0.06,
        angle: Math.sin(i * 7) * 0.12,
      });
      Composite.add(this.engine.world, rigid);
      return {
        id: i,
        project: i % this.projectCount,
        r,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: rigid.angle,
        removed: false,
        rigid,
      };
    });
    this.jaws = this.fingers().map((segment) => {
      const length = Math.hypot(
        segment.b.x - segment.a.x,
        segment.b.y - segment.a.y,
      );
      const rigid = Bodies.rectangle(
        (segment.a.x + segment.b.x) / 2,
        (segment.a.y + segment.b.y) / 2,
        length,
        this.radius * 0.15,
        {
          ...wall,
          angle: Math.atan2(
            segment.b.y - segment.a.y,
            segment.b.x - segment.a.x,
          ),
          friction: 1,
          frictionStatic: 1.2,
          chamfer: { radius: this.radius * 0.06 },
        },
      );
      Composite.add(this.engine.world, rigid);
      return rigid;
    });
  }
  move(delta) {
    if (["idle", "lowering"].includes(this.phase))
      this.targetX = Math.max(
        this.radius,
        Math.min(this.width - this.radius, this.targetX + delta),
      );
  }
  steer(direction) {
    this.direction = Math.max(-1, Math.min(1, direction));
  }
  grab() {
    if (this.phase !== "idle" || !this.bodies.some((b) => !b.removed))
      return false;
    this.attemptWon = false;
    this.deliveryCandidates.clear();
    this.transition("lowering");
    return true;
  }
  release() {
    if (this.phase === "lowering") this.transition("closing");
  }
  transition(phase) {
    this.phase = phase;
    this.elapsed = 0;
    this.onEvent({ type: "phase", phase });
  }
  // Jaws close inward around a pocket approximately one prize wide. The curled
  // ends can physically support a body from underneath, or shove it aside.
  fingers() {
    const r = this.radius,
      half = r * (1.08 + this.open * 0.82),
      root = this.y - r * 1.55;
    return [-1, 1].flatMap((side) => {
      const a = { x: this.x + side * r * 0.2, y: root };
      const b = { x: this.x + side * half, y: this.y - r * 0.22 };
      const c = { x: this.x + side * half, y: this.y + r * 0.62 };
      const d = { x: this.x + side * (half - r * 0.36), y: this.y + r * 0.93 };
      return [
        { a, b },
        { a: b, b: c },
        { a: c, b: d },
      ];
    });
  }
  step(dt) {
    this.elapsed += dt;
    if (["idle", "lowering"].includes(this.phase) && this.direction)
      this.move(this.direction * 155 * dt);
    const maxTravel = 150 * dt,
      dx = this.targetX - this.x;
    this.x += Math.sign(dx) * Math.min(Math.abs(dx), maxTravel);
    if (this.phase === "lowering") {
      this.y = Math.min(this.floor - this.radius * 0.95, this.y + 115 * dt);
      // Only the floor is a safety stop. Releasing the control determines depth.
      if (this.y >= this.floor - this.radius * 0.95) this.release();
    } else if (this.phase === "closing") {
      this.open = Math.max(0, 1 - this.elapsed / 0.8);
      if (this.elapsed >= 0.95) this.transition("lifting");
    } else if (this.phase === "lifting") {
      this.y = Math.max(this.homeY, this.y - 85 * dt);
      if (this.y <= this.homeY) {
        this.targetX = Math.max(this.radius, this.chuteX * 0.48);
        this.transition("carrying");
      }
    } else if (this.phase === "carrying") {
      if (Math.abs(this.x - this.targetX) < 0.5) {
        // Observe real contact only at the delivery position. This never binds
        // prizes to the claw or alters their physical movement.
        this.deliveryCandidates.clear();
        for (const prize of this.bodies) {
          if (
            !prize.removed &&
            prize.rigid.bounds.max.y < this.chuteTop &&
            Query.collides(prize.rigid, this.jaws).length > 0
          ) {
            this.deliveryCandidates.add(prize.id);
          }
        }
        this.transition("releasing");
      }
    } else if (this.phase === "releasing") {
      this.open = Math.min(1, this.elapsed / 0.7);
      if (this.elapsed > 3) {
        if (!this.attemptWon) this.onEvent({ type: "miss" });
        this.deliveryCandidates.clear();
        this.targetX = this.width * 0.55;
        this.transition("returning");
      }
    } else if (this.phase === "returning") {
      if (Math.abs(this.x - this.targetX) < 0.5) this.transition("idle");
    }
    this.fingers().forEach((segment, i) => {
      const body = this.jaws[i];
      const dx = segment.b.x - segment.a.x,
        dy = segment.b.y - segment.a.y;
      const length = Math.hypot(dx, dy),
        nx = (-dy / length) * this.radius * 0.075,
        ny = (dx / length) * this.radius * 0.075;
      // Match the visible segment exactly, including changing shoulder length.
      // setVertices recentres the polygon on its old position; setPosition then
      // records the actuator displacement for the contact velocity solver.
      Body.setVertices(body, [
        { x: segment.a.x + nx, y: segment.a.y + ny },
        { x: segment.b.x + nx, y: segment.b.y + ny },
        { x: segment.b.x - nx, y: segment.b.y - ny },
        { x: segment.a.x - nx, y: segment.a.y - ny },
      ]);
      Body.setPosition(
        body,
        {
          x: (segment.a.x + segment.b.x) / 2,
          y: (segment.a.y + segment.b.y) / 2,
        },
        true,
      );
    });
    Engine.update(this.engine, dt * 1000);
    for (const prize of this.bodies) {
      if (prize.removed) continue;
      const body = prize.rigid;
      prize.x = body.position.x;
      prize.y = body.position.y;
      prize.angle = body.angle;
      prize.vx = body.velocity.x;
      prize.vy = body.velocity.y;
      if (
        body.bounds.max.x < this.chuteX - 4 &&
        body.bounds.min.y > this.floor
      ) {
        prize.removed = true;
        Composite.remove(this.engine.world, body);
        if (
          this.phase === "releasing" &&
          this.open > 0 &&
          this.deliveryCandidates.has(prize.id)
        ) {
          this.attemptWon = true;
          this.deliveryCandidates.delete(prize.id);
          this.onEvent({ type: "won", project: prize.project });
        }
      }
    }
  }
  dispose() {
    Composite.clear(this.engine.world, false);
    Engine.clear(this.engine);
  }
}
