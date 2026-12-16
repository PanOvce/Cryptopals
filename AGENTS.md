# Cryptopals

## Project overview

This static learning project currently verifies the Rust-to-browser integration
with a text echo form. Cryptopals challenges remain open for the learner.

## Technology stack

- Rust 2024 workspace. `rust-toolchain.toml` pins Rust 1.100.1, rustfmt,
  Clippy and the `wasm32-unknown-unknown` target.
- Use Node.js 24.22.1 from `.nvmrc` and npm. The frontend uses React 19,
  TypeScript 7, Vite 8, Oxlint and local wasm-pack 0.15.2.

## Repository structure

- `crates/cryptopals-core/src/lib.rs` holds reusable Rust logic and unit tests.
- `crates/cryptopals-wasm/src/lib.rs` exposes the core through wasm-bindgen.
- `frontend/index.html` loads `frontend/src/main.tsx`, which mounts
  `App.tsx` in React Strict Mode and imports `index.css`.
- `frontend/vite.config.ts` controls the base URL and Rust rebuilds.

## Architecture

Keep algorithms in core and browser conversions in the Wasm crate. The core
echo borrows its input. The binding returns an owned String. React calls the
binding through `frontend/src/wasm.ts`, which caches one initialization promise
across mounts. Keep generated imports in that module.

## Business rules and invariants

- Process text locally in the browser. Preserve whitespace, Unicode and empty input.
- Enable the form only after Wasm is ready. On failure, show the reload prompt.
- Clear stale output on edits. Keep the waiting state (`null`) distinct from a
  submitted empty string (`''`).

## Build and run commands

Run Rust checks from the repository root with rustup installed.

```sh
cargo fmt --all --check
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --locked
cargo build --workspace --target wasm32-unknown-unknown --locked
```

Run npm commands in `frontend/` with the pinned Node version active.

- Run `npm ci` for a clean install. The first Wasm build may download tools.
- Run `npm run dev` for development at `/`. The predev hook builds debug Wasm.
- Run `npm run lint` and `npm run build` for frontend checks. The build generates
  release bindings before TypeScript checking and Vite bundling.
- After building, run `npm run preview` and open the printed URL under `/Cryptopals/`.

## Testing strategy

Add native tests beside core logic in the `#[cfg(test)]` module. The existing
test covers empty input, whitespace and Unicode. For integration changes,
reload the production preview, check that Wasm loads, submit `Příliš 🦀`,
then edit and submit empty input. Verify the waiting and empty states separately.

## Coding conventions

Follow rustfmt and document public core functions with Rust doc comments.
Match the frontend's two-space indentation, single quotes, functional components
and hooks. Preserve form labels, status announcements and error alerts.

## Development workflow

- Vite watches Rust sources under `crates/` and workspace and crate manifests.
  A successful rebuild reloads the page and resets form state. Check the
  terminal after failures and save again to retry.
- Keep `Cargo.lock` and `frontend/package-lock.json` tracked. Leave generated
  `frontend/src/wasm-pkg/`, `frontend/dist/`, `node_modules/` and `target/` out of Git.
- `.github/workflows/deploy.yml` checks pull requests and pushes to `main`.
  Only successful pushes to `main` publish the frontend build to GitHub Pages.

## Known limitations

There are no automated binding or browser tests. Native tests do not exercise
Wasm initialization, UI error handling or asset loading under the Pages path.
A rejected initialization promise stays cached until reload.
