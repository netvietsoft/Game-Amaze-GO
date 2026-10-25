# ADR-001: Native Kotlin + Jetpack Compose Android Client, 16 Standalone HTML5 Games, and Zero-External-Dependency TS+Node Backend

- **Status**: Accepted
- **Context**: `VAN-HANH/Task.txt` requires native Kotlin + Jetpack Compose for Android, 16 standalone games in `CONVERT/games/`, a unified Web Portal in `CONVERT/apps/web/`, and a TypeScript + Node.js Backend in `CONVERT/Backend/` running on a dynamic port in `1000..10000`.
- **Decision**: Build a clean Kotlin + Jetpack Compose Android app with full 16-mode engine and JUnit 4 test suite; build 16 standalone HTML5 games and a unified portal sharing extracted UnityFS v8 JSON levels; build a TypeScript + Node.js HTTP server with in-memory + persistent JSON-backed Relational & OLAP SQL engines so it runs reliably with zero external DB daemon dependencies.
