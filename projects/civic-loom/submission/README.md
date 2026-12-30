# Submission for Winter Labs

## System

Civic Loom selects English proposal excerpts. Each proposal earns the sum of the reciprocal of one plus the number of prior selections supported by each approving voter. Word coverage then discounts repeated topics. The summary describes proposals using a 250-word budget. No language model or external service is required. Support values in supplied matrices can include inferred preferences.

## Requirements

- CPU only, Python 3.9+ and Bash.
- Runtime scales with the vote matrix and up to 12 selection passes. Allow approximately a minute for an ordinary million-cell file.
- No model weights or additional dependencies.

OpenAI Codex wrote the implementation and documentation for Ayush Ojha.
