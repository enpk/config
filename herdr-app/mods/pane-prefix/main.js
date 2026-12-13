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
      .text_size(13).child("c  New tab     e  Send `     Esc  Cancel")
      .on_key_down((e, cx) => {
        cx.stop_propagation();
        if (e.is_held) return;
        closeOverlay(props().overlay);
        if (e.keystroke === "c") {
          run("tab.new");
        } else if (e.key !== "escape") {
          run("terminal.send_key", { keys: "`" });
          if (e.key !== "`" && e.keystroke !== "e") run("terminal.send_key", { keys: e.keystroke });
        }
      });
  }
}
