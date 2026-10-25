# System Architecture Overview

```mermaid
flowchart TD
  Android["apps/android (Kotlin + Jetpack Compose)"] --> API["Backend API Server (TS + Node.js :4120)"]
  WebPortal["apps/web (16-in-1 HTML5 Portal)"] --> API
  Standalone["games/01..16 (16 Standalone Games)"] --> Assets["assets/levels + audio + sprites"]
  WebPortal --> Assets
  Android --> Assets
  CMS["Backend/cms (/cms Admin Dashboard)"] --> API
```
