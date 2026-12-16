//! WebAssembly bindings for the Cryptopals core library.

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn echo(input: &str) -> String {
    cryptopals_core::echo(input).to_owned()
}
