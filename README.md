# Cryptopals

The Cargo workspace separates Rust implementations in `crates/cryptopals-core`
from browser bindings in `crates/cryptopals-wasm`. The React echo form calls Rust through
WebAssembly. Text stays in the browser.

## Development tools

Use the same versions locally and in CI.

- Install rustup. Cargo reads `rust-toolchain.toml` to select Rust 1.100.1,
  rustfmt, Clippy and the `wasm32-unknown-unknown` target.
- Use Node.js 24.22.1 with npm. With nvm, run `nvm install` from the repository root.
- Run `npm ci` in `frontend/` to install wasm-pack 0.15.2 and the React tools.
  The first Wasm build downloads the matching wasm-bindgen tools.

## Local development

Run Rust checks from the repository root.

```sh
cargo test --workspace --locked
cargo build --workspace --target wasm32-unknown-unknown --locked
```

Start the frontend from the repository root.

```sh
cd frontend
npm ci
npm run dev
```

`npm run dev` builds WebAssembly before starting Vite. Saving a Rust source
file under `crates/` or a workspace or crate `Cargo.toml` triggers another
build. On success, Vite reloads the whole page, resetting form state.
If compilation fails, check the terminal, fix the error and save again.
Generated files in `frontend/src/wasm-pkg/` are ignored by Git.

Run `npm run lint` and `npm run build` inside `frontend/` to check the code
and produce a production build. The build compiles Wasm in release mode
before checking TypeScript and bundling React.

## GitHub Pages

Pull requests run the Rust and frontend checks. After those checks pass on a
push to `main`, GitHub Actions publishes `frontend/dist/` to
[GitHub Pages](https://panovce.github.io/Cryptopals/).

To preview the production build, run `npm run build` and `npm run preview`
in `frontend/`, then open the printed URL under `/Cryptopals/`.
