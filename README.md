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

The Minimal layout uses Menlo at size 18 and the Ghostty Black theme. Copy the four mod directories `border-collie`, `minimal-tabs`, `spaces-agents` and `workflow` from [Sylvan Franklin’s pinned mods](https://github.com/SylvanFranklin/.config/tree/5065634067ab3165920e0e07bfbdd0382b4843c1/herdr-app/mods) into `~/.config/herdr-app/mods/`. Review mods before installing because they can run local commands. Keep Herdr’s bundled Files and Changes panels and your existing keybindings.

With Herdr Desktop running, link the files from this checkout and switch layouts.

```sh
ln -s "$PWD/herdr-app/themes/ghostty-black.json" ~/.config/herdr-app/themes/
ln -s "$PWD/herdr-app/layouts/minimal.json" ~/.config/herdr-app/layouts/
herdr-app do layout.switch '{"name":"minimal"}'
```

Return to the stock layout with `herdr-app do layout.switch '{"name":"main"}'`.

### Pane prefix

Copy `herdr-app/mods/pane-prefix` into `~/.config/herdr-app/mods/` and merge the backtick binding from `herdr-app/keys.json` into the terminal section of your keys file. Press backtick then **c** for a new tab (like a tmux window), **e** or another backtick for a literal backtick, or **Esc** to cancel. Customizing keys opts out of automatic default key updates.
