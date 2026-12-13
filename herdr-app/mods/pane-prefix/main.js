import { View, div } from "gpui-kit";
import { run, theme, props, closeOverlay, focused, spaces, panes, shared, setShared } from "herdr";

function ordered(space) {
  const tabs = spaces().find(s => s.id === space)?.tabs ?? [];
  const all = panes();
  return tabs.flatMap(t => all.filter(p => p.tab === t.id));
}

export default class PanePrefix extends View {
  init(_, cx) {
    if (!props()?.overlay) return;
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  render() {
    const f = focused();
    const key = "pane-history-" + f?.space;
    const history = shared(key) ?? [];
    // The always-mounted copy observes mouse, shortcut and command navigation.
    if (!props()?.overlay) {
      if (f?.pane && history[0] !== f.pane)
        setShared(key, [f.pane, ...history.filter(id => id !== f.pane)].slice(0, 32));
      return div();
    }
    const t = theme();
    return div().track_focus(this.handle).p(8).bg(t.input).text_color(t.foreground)
      .text_size(13).child("1–9 Pane   ` Last   c Tab   e Send `")
      .on_key_down((e, cx) => {
        cx.stop_propagation();
        if (e.is_held) return;
        const list = ordered(f?.space);
        closeOverlay(props().overlay);
        if (/^[0-9]$/.test(e.keystroke) || e.keystroke === "`") {
          const dest = e.key === "`"
            ? history.filter(id => id !== f?.pane).map(id => list.find(p => p.pane === id)).find(Boolean)
            : list[(Number(e.key) || 10) - 1];
          if (dest) run("pane.focus", { pane: dest.pane });
        } else if (e.keystroke === "c") {
          run("tab.new");
        } else if (e.key !== "escape") {
          run("terminal.send_key", { keys: "`" });
          if (e.keystroke !== "e") run("terminal.send_key", { keys: e.keystroke });
        }
      });
  }
}
