//! Reusable Cryptopals algorithms and challenge implementations.

/// Return the input unchanged to verify the browser integration.
pub fn echo(input: &str) -> &str {
    input
}

#[cfg(test)]
mod tests {
    use super::echo;

    #[test]
    fn preserves_text() {
        for input in ["", "  \t\n ", "Příliš 🦀"] {
            assert_eq!(echo(input), input);
        }
    }
}
