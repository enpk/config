# Terminal dotfiles

The Everforest palette comes from [Sylvan Franklin’s dotfiles](https://github.com/SylvanFranklin/.config/tree/5065634067ab3165920e0e07bfbdd0382b4843c1). Ghostty uses a black background at 80% opacity. Herdr follows the terminal palette with matching highlights. The original desktop theme is in `herdr-app/themes/ghostty-everforest.json`.

## Install on macOS

From the repo root, move any existing configs aside first. These links keep edits in the checkout.

```sh
ghostty_dir="$HOME/Library/Application Support/com.mitchellh.ghostty"
mkdir -p "$ghostty_dir" "$HOME/.config/herdr"
ln -s "$PWD/ghostty/config.ghostty" "$ghostty_dir/config.ghostty"
ln -s "$PWD/herdr/config.toml" "$HOME/.config/herdr/config.toml"
```

Run `ghostty +validate-config` and press **Cmd Shift ,** in Ghostty to reload. Open a new window to see opacity changes. With Herdr running, use `herdr config check && herdr server reload-config`.

## Herdr Desktop

The Minimal layout uses Menlo at size 18 and the Ghostty Black theme. Copy this repo’s `herdr-app/mods/bengal` and `herdr-app/mods/pane-prefix` into `~/.config/herdr-app/mods/`. Copy the three mod directories `minimal-tabs`, `spaces-agents` and `workflow` from [Sylvan Franklin’s pinned mods](https://github.com/SylvanFranklin/.config/tree/5065634067ab3165920e0e07bfbdd0382b4843c1/herdr-app/mods) into `~/.config/herdr-app/mods/`. Review mods before installing because they can run local commands. Keep Herdr’s bundled Files and Changes panels and your existing keybindings.

With Herdr Desktop running, link the files from this checkout and switch layouts.

```sh
ln -s "$PWD/herdr-app/themes/ghostty-black.json" ~/.config/herdr-app/themes/
ln -s "$PWD/herdr-app/layouts/minimal.json" ~/.config/herdr-app/layouts/
herdr-app do layout.switch '{"name":"minimal"}'
```

Return to the stock layout with `herdr-app do layout.switch '{"name":"main"}'`.

### Pane prefix

Copy `herdr-app/mods/pane-prefix` into `~/.config/herdr-app/mods/` and merge the backtick binding from `herdr-app/keys.json` into the terminal section of your keys file. In Minimal, press backtick then **1–9** or **0** for panes 1–10 in the current space, counting splits in tab order. Double backtick returns to the previous pane. After the prefix, **c** creates a tab, **e** sends a literal backtick and **Esc** cancels. Customizing keys opts out of automatic default key updates.

The Bengal crouches during work and gives a silent roar before settling into a loaf on completion. Click it to replay the roar and focus an agent that needs attention.
