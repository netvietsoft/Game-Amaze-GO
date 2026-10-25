# Testing Strategy

1. **Android Unit & Parity Tests**: Gradle `testDebugUnitTest` verifying all 16 game modes, brand sanitization, and AdMob test IDs.
2. **Backend E2E Tests**: Automated HTTP assertions against all `/api/v1/*` endpoints and `/cms`.
3. **Brand Leak Scanner**: Automated regex scan across all source files ensuring 0 occurrences of forbidden legacy strings.
4. **Real Device / ADB Check**: Honest TCP probe and ADB connection verification against `192.168.1.2:35977`.
