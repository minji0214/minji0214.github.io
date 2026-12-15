import test from "node:test";
import assert from "node:assert/strict";
import Matter from "matter-js";
import { ClawWorld } from "../src/components/playground/physics.mjs";
const advance = (world, seconds) => {
  for (let i = 0; i < seconds * 120; i++) world.step(1 / 120);
};
function singlePrize(width) {
  const events = [];
  const world = new ClawWorld(width, 700, (e) => events.push(e));
  for (const prize of world.bodies.slice(1))
    Matter.Composite.remove(world.engine.world, prize.rigid);
  world.bodies = [world.bodies[0]];
  Matter.Body.setPosition(world.bodies[0].rigid, {
    x: width * 0.6,
    y: world.floor - world.radius,
  });
  world.targetX = width * 0.6;
  advance(world, 3);
  return { world, events, prize: world.bodies[0] };
}
function attempt(world, prize, depth) {
  assert.equal(world.grab(), true);
  assert.equal(
    world.grab(),
    false,
    "starting twice must not reset a live attempt",
  );
  for (
    let i = 0;
    i < 1500 &&
    world.y < prize.y + depth * prize.r &&
    world.phase === "lowering";
    i++
  )
    world.step(1 / 120);
  world.release();
  advance(world, 20);
}
for (const width of [375, 1200]) {
  test(`Matter settles a rotating pile inside the cabinet at ${width}px`, () => {
    const world = new ClawWorld(width, 700);
    advance(world, 12);
    for (const p of world.bodies) {
      assert.ok(
        Number.isFinite(p.x) &&
          Number.isFinite(p.y) &&
          Number.isFinite(p.angle),
      );
      assert.ok(p.rigid.bounds.max.y <= world.floor + 3);
    }
    assert.ok(world.bodies.some((p) => p.y < world.floor - p.r * 3));
    world.dispose();
  });
  test(`physical fingers can deliver a correctly positioned prize at ${width}px`, () => {
    const { world, events, prize } = singlePrize(width);
    attempt(world, prize, -0.2);
    assert.equal(world.phase, "idle");
    assert.ok(events.some((e) => e.type === "won"));
    assert.ok(prize.removed);
    assert.ok(
      !Matter.Composite.allBodies(world.engine.world).includes(prize.rigid),
    );
    world.dispose();
  });
  test(`releasing too shallow fails with the same aligned prize at ${width}px`, () => {
    const { world, events, prize } = singlePrize(width);
    attempt(world, prize, -1.6);
    assert.ok(!prize.removed);
    assert.ok(events.some((e) => e.type === "miss"));
    assert.ok(!events.some((e) => e.type === "won"));
    world.dispose();
  });
}
test("a prize does not follow a closed claw unless their colliders touch", () => {
  const { world, prize } = singlePrize(1200);
  world.x = 120;
  world.targetX = 120;
  world.y = 220;
  world.open = 0;
  world.transition("lifting");
  const original = prize.x;
  advance(world, 3);
  assert.ok(Math.abs(prize.x - original) < 2);
  assert.ok(
    !("held" in world) && !("releasedId" in world) && !("gripOffset" in world),
  );
  world.dispose();
});
test("user controls descent depth; the pile is not an automatic stop", () => {
  const { world, prize } = singlePrize(1200);
  world.grab();
  advance(world, 1);
  assert.equal(world.phase, "lowering");
  const y = world.y;
  world.release();
  advance(world, 0.4);
  assert.equal(world.phase, "closing");
  assert.equal(world.y, y);
  assert.ok(world.open < 1);
  world.dispose();
});
test("a loose prize falling into the chute must not open a portfolio", () => {
  const { world, events, prize } = singlePrize(1200);
  Matter.Body.setPosition(prize.rigid, {
    x: world.chuteX * 0.5,
    y: world.floor + prize.r * 1.5,
  });
  advance(world, 0.1);
  assert.equal(events.filter((e) => e.type === "won").length, 0);
  world.dispose();
});
test("a missed prize cannot win merely by bouncing into the chute during a cycle", () => {
  const { world, events, prize } = singlePrize(1200);
  world.grab();
  world.release();
  Matter.Body.setPosition(prize.rigid, {
    x: world.chuteX * 0.5,
    y: world.floor + prize.r * 1.5,
  });
  advance(world, 12);
  assert.equal(events.filter((e) => e.type === "won").length, 0);
  assert.ok(events.some((e) => e.type === "miss"));
  world.dispose();
});

test("five portfolio categories survive physical pile simulation", () => {
  const world = new ClawWorld(1000, 700, () => {}, 5);
  advance(world, 4);
  assert.deepEqual([...new Set(world.bodies.map((body) => body.project))].sort(), [0, 1, 2, 3, 4]);
  for (const body of world.bodies) {
    assert.ok(Number.isFinite(body.rigid.position.x));
    assert.ok(Number.isFinite(body.rigid.position.y));
  }
  world.dispose();
});
