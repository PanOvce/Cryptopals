//! Reusable Cryptopals algorithms and challenge implementations.

use base64::Engine;
use base64::prelude::BASE64_STANDARD;

/// Return the input unchanged to verify the browser integration.
pub fn echo(input: &str) -> &str {
    input
}

/// Encode hexadecimal input as standard Base64. Panics on invalid hex.
pub fn hex_to_base64(input: &str) -> String {
    let decoded = hex::decode(input).unwrap();
    BASE64_STANDARD.encode(decoded.as_slice())
}

/// Run a numbered challenge with the text and optional second field from the runner.
/// Return `Ok(Some(output))` for a solution, `Ok(None)` for unfinished work,
/// or `Err(message)` for invalid input.
pub fn run_challenge(id: u32, input: &str, parameter: &str) -> Result<Option<String>, String> {
    match id {
        1 => Ok(Some(hex_to_base64(input))),
        2..=66 => {
            let _ = (input, parameter);
            Ok(None)
        }
        _ => Err(format!("Unknown challenge {id}")),
    }
}

#[cfg(test)]
mod tests {
    use super::{echo, run_challenge};

    #[test]
    fn rejects_unknown_challenges() {
        for id in [0, 67] {
            assert!(run_challenge(id, "", "").is_err());
        }
    }

    #[test]
    fn preserves_text() {
        for input in ["", "  \t\n ", "Příliš 🦀"] {
            assert_eq!(echo(input), input);
        }
    }
}
