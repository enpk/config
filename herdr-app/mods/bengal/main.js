import { View, div, image } from "gpui-kit";
import { v_flex } from "gpui-base";
import { agents, run, window } from "herdr";

// Travel along the same drawings in either direction. A change of mind
// midway through getting up simply reverses the current step.
const HUNT = 0, REST = 3, LOAF = 5, ROAR = 7;
const clips = [
  { pose: 1, count: 64, ms: 85 },
  { step: 1, ms: 90 },
  { step: 0, ms: 95 },
  { pose: 0, count: 64, ms: 105 },
  { step: 2, ms: 115 },
  { pose: 2, count: 64, ms: 132 },
  { step: 3, ms: 85 },
  { pose: 3, count: 16, ms: 70 },
];
function path(at, frame = 0) {
  const clip = clips[at];
  const index = clip.step ?? frame;
  return 'mods/bengal/frames/' + (clip.pose ?? 4) + '-' + String(index).padStart(2, '0') + '.png';
}

export default class Bengal extends View {
  init(_, cx) {
    this.done = new Map();
    this.frame = 0;
    this.next = 0;
    this.loafUntil = 0;
    this.calling = false;
    this.timer = null;
  }

  // One redraw per frame, independent of terminal output. Background windows
  // resume on the current drawing instead of playing a backlog.
  schedule(cx, now) {
    if (!window()?.visible) {
      this.timer?.cancel();
      this.timer = null;
      return;
    }
    if (this.timer && this.due === this.next) return;
    this.timer?.cancel();
    this.due = this.next;
    this.timer = cx.timer.after(Math.max(1, this.next - now), tick => {
      this.timer = null;
      tick.notify();
    });
  }

  advance(all, now) {
    const done = all.filter(a => a.status === "done");
    const working = all.some(a => a.status === "working");
    if (done.some(a => !this.done.has(a.address) || this.done.get(a.address) !== a.seq))
      this.calling = true;
    this.done = new Map(done.map(a => [a.address, a.seq]));
    this.at ??= working ? HUNT : REST;
    if (now >= this.next && this.at === ROAR && this.frame === clips[ROAR].count - 1) {
      this.calling = false;
      this.loafUntil = now + 4500;
    }
    const goal = this.calling ? ROAR : done.length || now < this.loafUntil ? LOAF : working ? HUNT : REST;
    if (now >= this.next) {
      if (this.at !== goal) {
        this.at += Math.sign(goal - this.at);
        this.frame = 0;
      } else {
        this.frame = (this.frame + 1) % clips[this.at].count;
      }
      this.next = now + (this.at === goal ? clips[this.at].ms : 90);
    }
    return goal;
  }

  render(cx) {
    const now = Date.now();
    const goal = this.advance(agents(), now);
    this.schedule(cx, now);
    const clip = clips[this.at];
    const current = path(this.at, this.frame);
    // Request the next two drawings before they become visible.
    const preload = [1, 2].map(i => this.at === goal
      ? path(this.at, (this.frame + i) % clip.count)
      : path(this.at + Math.sign(goal - this.at) * Math.min(i, Math.abs(goal - this.at))));
    return v_flex().id("bengal").size_full().items_center().justify_center().cursor_pointer()
      .on_click((_, click) => {
        const target = agents().filter(a => ["blocked", "done"].includes(a.status))
          .sort((a,b) => Number(b.status === "blocked") - Number(a.status === "blocked") || b.seq - a.seq)[0];
        if (target) run("agent.focus", { terminal: target.address });
        this.calling = true;
        click.notify();
      })
      .child(div().relative().w(196).h(196).children([
        image(current).absolute().left(0).top(0).w(196).h(196),
        ...[...new Set(preload)].map(file => image(file).absolute().left(0).top(0).w(196).h(196).opacity(0)),
      ]));
  }
}
