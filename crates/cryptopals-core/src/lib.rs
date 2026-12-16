//! Reusable Cryptopals algorithms and challenge implementations.

/// Return the input unchanged to verify the browser integration.
pub fn echo(input: &str) -> &str {
    input
}

/// Run a numbered challenge with the text and optional second field from the runner.
/// Return `Ok(Some(output))` for a solution, `Ok(None)` for unfinished work,
/// or `Err(message)` for invalid input.
pub fn run_challenge(id: u32, input: &str, parameter: &str) -> Result<Option<String>, String> {
    match id {
        // Add solutions above the fallback, for example:
        // 1 => hex_to_base64(input).map(Some),
        1..=66 => {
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
