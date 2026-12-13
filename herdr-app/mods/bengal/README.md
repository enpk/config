# Bengal

[Watch the full loop](../../bengal-preview.webp). Herdr loads only the mod files and the transparent PNGs in `frames/`. Each 392 px frame displays at 196 logical pixels. Clicking the cat plays a silent roar and focuses an agent needing attention.

The runtime moves along a reversible sequence of poses. Working, resting and loafing each have 64 frames with different timing. The roar uses 16 frames, and four intermediate drawings connect the poses. The working cat lifts its head, listens and curls its tail. A finished agent triggers one roar followed by a loaf, held for at least 4.5 seconds.

## Artwork and rebuild

The original Bengal illustrations were generated with OpenAI image generation. `poses.png` supplies open eyes, the open mouth and ringed tail fur. `source/rest.png` supplies closed eyelids and the legs behind the tail. `source/steps.png` supplies the transition drawings. The renderer articulates the head and ears, moves the rib cage and draws the tail along a chain of joints. It runs offline.

From this directory, with a C++17 compiler, pkg-config, libpng, Node and img2webp installed, run

```sh
mkdir -p frames
clang++ -O3 -std=c++17 source/animate.cpp $(pkg-config --cflags --libs libpng) -o /tmp/herdr-bengal-render
for pose in 0 1 2 3 4; do /tmp/herdr-bengal-render "$pose"; done
node source/preview.cjs ../../bengal-preview.webp
herdr-app check "$PWD"
```

Run `node source/preview.cjs` without an output path to check the state sequence and frame coverage without rebuilding the preview.
