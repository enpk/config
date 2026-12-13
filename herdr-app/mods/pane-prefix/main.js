import { View, div } from "gpui-kit";
import { run, theme, props, closeOverlay } from "herdr";

export default class PanePrefix extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  render() {
    const t = theme();
    return div().track_focus(this.handle).p(8).bg(t.input).text_color(t.foreground)
      .text_size(13).child("c  Split right     `  Literal     Esc  Cancel")
      .on_key_down((e, cx) => {
        cx.stop_propagation();
        if (e.is_held) return;
        closeOverlay(props().overlay);
        if (e.keystroke === "c") {
          run("pane.split", { direction: "right" });
        } else if (e.key !== "escape") {
          run("terminal.send_key", { keys: "`" });
          if (e.key !== "`") run("terminal.send_key", { keys: e.keystroke });
        }
      });
  }
}
