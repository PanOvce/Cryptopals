//! WebAssembly bindings for the Cryptopals core library.

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn echo(input: &str) -> String {
    cryptopals_core::echo(input).to_owned()
}

#[wasm_bindgen(js_name = runChallenge)]
pub fn run_challenge(id: u32, input: &str, parameter: &str) -> Result<Option<String>, JsError> {
    cryptopals_core::run_challenge(id, input, parameter).map_err(|message| JsError::new(&message))
}
