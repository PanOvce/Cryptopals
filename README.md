# Cryptopals

The Cargo workspace separates Rust implementations in `crates/cryptopals-core`
from browser bindings in `crates/cryptopals-wasm`. The React runner calls Rust through
WebAssembly. Text stays in the browser.

## Verify a solution

Use the sidebar picker to switch among all eight [Cryptopals sets](https://cryptopals.com/).
The URL fragment selects the challenge by its global ID, from `#challenge-1`
through `#challenge-66`.

1. Start the development server as described below. Select **Rust echo** and
   run it to check the connection independently of your solutions.
2. Implement your function in `crates/cryptopals-core/src/lib.rs` or a module
   under it. Add a match arm to `run_challenge` before the unfinished fallback.
   For a function returning `Result<String, String>`, the first arm could be
   `1 => hex_to_base64(input).map(Some),`. The second field is passed as
   `parameter` for challenges 2, 5, 7, 9, 10, 18 and 28. Otherwise it is an empty string.
3. Return `Ok(Some(output))` for success, including an empty string, or
   `Err(message)` for a rejected input. `Ok(None)` means unfinished.
4. After Vite reloads, select the challenge and click **Run challenge**.
   **Example** compares the returned text exactly, including whitespace and
   case. For **Self-test**, both arguments are empty strings. Run your own
   assertions in Rust and return `Ok(Some("ok".into()))` only when they pass.
   A failed check can return `Err(message)`. The UI trusts this result.
5. **Custom** lets you supply both input and expected output. Only examples
   and self-tests count toward per-set progress, which resets on reload.

[Set 1](https://cryptopals.com/sets/1) challenges 1 and 2 use the published
examples. Challenges 3–10, 15, 18, 21 and 28 use small local fixtures.
The other challenges use self-tests. See
`frontend/src/challenges.ts` for the expected text formats. A passing example
only checks one case. Add native tests for edge cases alongside each solution.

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
