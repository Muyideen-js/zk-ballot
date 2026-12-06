#!/usr/bin/env node
// Runs circom (the WASM build shipped in the `circom2` npm package) so that
// `ctg zk build` works on Windows, where Caatinga pins no native circom release.
//
// Why not circom2's own CLI: it rewrites every non-flag argument to a path
// relative to the current directory with `path.relative`, which yields
// backslashes on Windows. The WASI filesystem only understands "/", so relative
// includes and the `-o` output directory both break. This launcher is the same
// logic with POSIX separators.
//
// Point Caatinga at it with CAATINGA_CIRCOM (see tools/circom.cmd and README).
const fs = require("node:fs");
const path = require("node:path");
const { CircomRunner, bindings } = require("circom2");

const cwd = process.cwd();
const toWasiPath = (p) => (path.relative(cwd, p) || ".").split(path.sep).join("/");

