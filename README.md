# Cryptopals

The Cargo workspace separates Rust implementations in `crates/cryptopals-core`
from browser bindings in `crates/cryptopals-wasm`. The React frontend currently
runs independently.

## Development tools

Use the same versions locally and in CI.

- Install rustup. Cargo reads `rust-toolchain.toml` to select Rust 1.100.1,
  rustfmt, Clippy and the `wasm32-unknown-unknown` target.
- Use Node.js 24.22.1 with npm. With nvm, run `nvm install` from the repository root.
- For the upcoming browser integration, install wasm-pack 0.15.2 with
  `cargo install wasm-pack --version 0.15.2 --locked`.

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

Run `npm run lint` and `npm run build` inside `frontend/` to check the code
and produce a production build.

## GitHub Pages

Pull requests run the Rust and frontend checks. After those checks pass on a
push to `main`, GitHub Actions publishes `frontend/dist/` to
[GitHub Pages](https://panovce.github.io/Cryptopals/).

To preview the production build, run `npm run build` and `npm run preview`
in `frontend/`, then open the printed URL under `/Cryptopals/`.
