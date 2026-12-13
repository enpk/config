// Drive the real mod clock with scripted agent events. Run from bengal/.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const source = fs.readFileSync("main.js", "utf8").replace(/^import .*$/gm, "").replace("export default class", "return class");
const { Cat, path } = new Function("View", source.replace("return class", "class") + "\nreturn { Cat: Bengal, path }")(class {});
const cat = new Cat();
cat.init();
let now = 0;
const args = ["-loop", "0", "-mixed", "-q", "90"];
const seen = new Set();
function step(status) {
  const goal = cat.advance(status ? [{address: "t1", status, seq: 1}] : [], now);
  const file = path(cat.at, cat.frame).slice("mods/bengal/".length);
  assert(fs.existsSync(file), file);
  seen.add(file);
  args.push("-d", String(cat.next - now), file);
  now = cat.next;
  return goal;
}
for (let i=0;i<64;i++) step("working");
assert.equal(cat.at,0);
for (let i=0;i<30;i++) step("done");
assert.equal(cat.at,5);
for (let i=0;i<60;i++) step("done");
assert.equal(cat.at,5);
for (let i=0;i<65;i++) step(null);
assert.equal(cat.at,3);
for (let i=0;i<3;i++) step("working");
assert.equal(cat.at,0);
assert.equal(seen.size,212);
console.log("All 212 frames verified, including return to work");
if (process.argv[2]) {
  const result = spawnSync("img2webp", [...args,"-o",process.argv[2]], {stdio:"inherit"});
  assert.equal(result.status,0);
}
