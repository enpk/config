import { View, div, image } from "gpui-kit";
import { v_flex } from "gpui-base";
import { agents, run } from "herdr";

export default class Bengal extends View {
  init(_, cx) {
    this.until = 0;
    this.settled = 0;
    this.done = new Map();
    cx.timer.every(100, tick => {
      if (this.next && Date.now() >= this.next) tick.notify();
    });
  }
  render() {
    const all = agents(), now = Date.now();
    const finished = all.filter(a => a.status === "done");
    if (finished.some(a => this.done.get(a.address) !== a.seq)) {
      this.until = now + 850;
      this.settled = now + 6000;
    }
    this.done = new Map(finished.map(a => [a.address, a.seq]));
    const working = all.some(a => a.status === "working");
    const loaf = finished.length || (!working && now < this.settled);
    const pose = now < this.until ? 3 : loaf ? 2 : working ? 1 : 0;
    this.next = pose === 3 ? this.until : pose === 2 && !finished.length ? this.settled : 0;
    const size = 196;
    return v_flex().id("bengal").size_full().items_center().justify_center().cursor_pointer()
      .on_click((_, cx) => {
        const target = agents().filter(a => ["blocked", "done"].includes(a.status))
          .sort((a,b) => Number(b.status === "blocked") - Number(a.status === "blocked") || b.seq - a.seq)[0];
        if (target) run("agent.focus", { terminal: target.address });
        this.until = Date.now() + 850;
        this.settled = this.until + 2200;
        cx.notify();
      })
      .child(div().relative().overflow_hidden().w(size).h(size)
        .child(image("mods/bengal/poses.png").absolute().w(size*2).h(size*2)
          .left(-(pose%2)*size).top(pose >= 2 ? -size : 0)));
  }
}
