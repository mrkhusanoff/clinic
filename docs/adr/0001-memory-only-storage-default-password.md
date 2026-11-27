# ADR 0001: Memory-only storage and default shared password

Status: accepted (2026-11-27)

Context: ClinicBook needed a Notion token and a facilitator-set password to start. The goal is a zero-setup local QA lab.

Decision: Keep all data in memory; remove the Notion persistence layer and its sink abstraction (YAGNI). Default `TRAINING_PASSWORD` to `123`, still overridable by env.

Consequences: simpler code, no external calls, no credentials. Data resets on restart. A known weak default password, safe only on a local training instance.

Alternatives rejected: local JSON file persistence (new code and failure modes, not requested).
