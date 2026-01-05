# Product Requirements Document (PRD): PDFixly

| Project Metadata | Details |
| :--- | :--- |
| **Project Name** | PDFixly |
| **Version** | 1.2.0 |
| **Status** | In Development |
| **Last Updated** | January 5, 2026 |
| **Target Audience** | Office Users, Freelancers, Small Businesses |
| **Deployment Model** | Self-hosted |
| **Hosting** | Linux VPS / Cloud |

---

## 1. Executive Summary

**PDFixly** is a SaaS-ready, web-based PDF editing platform focused on **visual correctness and controlled editing** using an overlay-based architecture.

Instead of attempting unreliable semantic PDF reconstruction, the system:
- Replaces text visually using overlays
- Supports annotations, signatures, and page operations
- Uses **OCR-assisted text replacement** to extend editing to scanned PDFs
- Delivers a **mobile-friendly editing experience**
- Is architected for **multi-tenant SaaS scalability**

This approach prioritizes *engineering truth, performance, and predictable UX*.

---

## 2. Product Philosophy & Scope Boundaries

### 2.1 Core Philosophy
- PDFs are **render targets**, not document models
- Editing is **area-based**, not paragraph-based
- Accuracy is **visual**, not semantic
- User control > automatic magic

### 2.2 Explicit Non-Goals
- Word-like semantic editing
- Guaranteed font preservation
- Full document reflow across pages
- Academic / complex layout reconstruction

---

## 3. Technical Architecture & Stack

### 3.1 High-Level Architecture

The system uses a **Render → Overlay → Rebuild → Flatten** pipeline:

1. **Render**
   - PDF.js renders pages and extracts text bounding boxes
2. **Overlay**
   - All edits stored as overlay instructions (JSON)
3. **OCR Assist (Optional)**
   - OCR text used only to *enable selection*, not reflow
4. **Rebuild**
   - Backend masks original content and draws overlays
5. **Flatten**
   - Exported PDF is finalized and reader-compatible

---

### 3.2 Tech Stack (Adjusted for SaaS & OCR)

#### Frontend
- React.js
- PDF.js
- Canvas + SVG hybrid overlays
- Tailwind CSS
- Redux Toolkit
- Hammer.js / Pointer Events (touch gestures)

#### Backend
- Node.js
- Express.js / Fastify
- PDF processing: `pdf-lib`
- OCR engine: Tesseract.js (server-side)
- Image processing: Sharp
- Job queue: BullMQ (Redis-backed)

#### Infrastructure
- Dockerized services
- Redis (jobs, rate limiting)
- Nginx (reverse proxy)

---

## 4. Functional Requirements

### 4.1 Authentication & SaaS Access (Auth)

- **REQ-01:** System must support user authentication (email/password).
- **REQ-02:** Passwords hashed using bcrypt.
- **REQ-03:** Session managed via secure HttpOnly cookies or JWT.
- **REQ-04:** Multi-tenant architecture with tenant isolation.
- **REQ-05:** Anonymous usage allowed with strict limits (marketing funnel).

---

### 4.2 PDF Upload & Lifecycle (PDF)

- **REQ-06:** Users can upload PDFs (size limits configurable per plan).
- **REQ-07:** Uploaded PDF files must be stored temporarily via an abstracted, pluggable storage layer (defaulting to OS-level ephemeral storage such as /tmp), with per-user or per-job isolation and no direct public access, enabling future migration to object storage without changes to core processing logic.
- **REQ-08:** Automatic cleanup after export or TTL expiration.
- **REQ-09:** Virus/malformed PDF detection before processing.

---

### 4.3 Viewing & Navigation (Viewer)

- **REQ-10:** Zoom, pan, page navigation.
- **REQ-11:** Mobile-friendly gestures (pinch-to-zoom, swipe).
- **REQ-12:** Lazy-load pages for large documents.
- **REQ-13:** Coordinate consistency across zoom levels.

---

### 4.4 Overlay-Based Text Editing (Fake Editing)

- **REQ-14:** Users can click detected text bounding boxes.
- **REQ-15:** Editing occurs within visual overlay boxes.
- **REQ-16:** Original text is hidden, not modified.
- **REQ-17:** Editable properties:
  - Text
  - Font family (fallback)
  - Font size
  - Color
- **REQ-18:** Overflow modes:
  - Clip
  - Scale-to-fit
  - Grow downward only

---

### 4.5 OCR-Assisted Text Replacement (OCR)

- **REQ-19:** OCR can be triggered per page or document.
- **REQ-20:** OCR output is used only to:
  - Enable text selection
  - Create editable bounding boxes
- **REQ-21:** OCR text is never assumed to be layout-accurate.
- **REQ-22:** OCR edits follow the same overlay replacement rules.
- **REQ-23:** OCR confidence below threshold disables auto-selection.

---

### 4.6 Annotations & Enhancements (Annotate)

- **REQ-24:** Add new text blocks.
- **REQ-25:** Freehand drawing.
- **REQ-26:** Highlight regions.
- **REQ-27:** Insert images.
- **REQ-28:** Shapes (rectangle, line).

---

### 4.7 Forms & Signatures (Forms)

- **REQ-29:** Detect existing form fields.
- **REQ-30:** Fill and export form data.
- **REQ-31:** Draw or upload signatures.
- **REQ-32:** Resize and reposition signatures.

---

### 4.8 Page Operations (Pages)

- **REQ-33:** Reorder pages (drag-and-drop).
- **REQ-34:** Rotate pages.
- **REQ-35:** Delete pages with confirmation.

---

### 4.9 Export & Preview (Export)

- **REQ-36:** Preview export before download.
- **REQ-37:** Flatten all overlays into final PDF.
- **REQ-38:** Ensure compatibility with standard PDF readers.

---

### 4.10 AI & Advanced Typography (AI-Fonts)

- **REQ-39:** AI-based analysis of PDF to detect used fonts (via Google Gemini).
- **REQ-40:** AI provides recommendations for font matching.
- **REQ-41:** Tenant-scoped custom font management (Upload TTF/OTF/WOFF).
- **REQ-42:** Use custom fonts in text overlays.
- **REQ-43:** Embed custom fonts in exported PDFs for visual fidelity.

---

## 5. Data Models

### 5.1 Edit Instruction Model

```json
{
  "id": "uuid",
  "tenantId": "uuid",
  "page": 1,
  "bbox": { "x": 120, "y": 540, "width": 200, "height": 24 },
  "originalText": "Invoice Date",
  "newText": "Invoice Due Date",
  "font": {
    "family": "Helvetica",
    "size": 12,
    "color": "#000000"
  },
  "overflowMode": "clip",
  "source": "pdf | ocr"
}
```

---

## 6. UI / UX Guidelines

- The application must use a **mobile-first, responsive layout** that adapts seamlessly across desktop, tablet, and mobile form factors.
- All interactive editing controls (resize handles, drag anchors, selection areas) must be **touch-friendly**, with sufficient hit areas for finger-based input.
- In edit mode, all editable elements (text boxes, images, annotations) must display **always-visible bounding boxes** to clearly communicate layout boundaries.
- The system must present **explicit warnings** when users perform edits that may affect layout integrity (e.g., text overflow, font size changes, reflow limitations).
- The editor must support a **session-based undo/redo stack**, allowing users to revert or reapply recent actions within the active editing session.

---

## 7. Security, Privacy & SaaS Readiness

| Area | Requirement |
|-----|------------|
| **Transport** | All client-server communication must enforce HTTPS with modern TLS configurations. |
| **Storage** | Uploaded PDFs and derived assets must be stored in **tenant-isolated storage**, preventing cross-tenant access. |
| **Processing** | OCR, rendering, and export operations must execute in **sandboxed background jobs** isolated from the main API layer. |
| **Rate Limits** | The system must enforce **per-user and per-tenant rate limits** for uploads, OCR usage, and exports based on subscription plan. |
| **Privacy** | User documents must not be indexed, analyzed, or used for model training or analytics beyond operational requirements. |
| **Compliance** | The platform must support **GDPR-friendly data retention policies**, including configurable TTLs and user-initiated deletion. |

---

## 8. Performance, Testing & Quality Assurance

### 8.1 Performance Targets

- **Initial PDF render (≤ 10 pages):** Must complete within **≤ 3 seconds** on a standard broadband connection.
- **Mobile interaction latency:** Common interactions (drag, resize, text input) must respond within **< 80ms** to ensure a smooth touch-first experience.
- **OCR processing:** Must be executed asynchronously with a visible **progress indicator**, ensuring the UI remains responsive at all times.
- **Export performance (≤ 20 pages):** PDF generation and download availability must complete within **≤ 5 seconds** under normal operating conditions.

### 8.2 Testing Strategy & Tooling

- The system must use **Jest** as the primary testing framework for both backend (Node.js/Express) and frontend (React) codebases.
- Backend tests must validate core business logic, document lifecycle handling, permission enforcement, and background job orchestration.
- Frontend tests must verify editor state transitions (e.g., undo/redo), permission-based rendering, and UI logic using Jest in combination with React Testing Library.
- Performance targets defined in Section 8.1 must be verifiable through repeatable test scenarios.

---

## 9. Risk Assessment & Mitigation

| Risk | Severity | Mitigation Strategy |
|----|--------|-------------------|
| OCR inaccuracies | Medium | Apply confidence thresholds and require manual user review before text replacement. |
| Mobile UX complexity | Medium | Use touch-first UI patterns and intentionally limit gesture complexity. |
| SaaS abuse (large or frequent uploads) | High | Enforce plan-based limits, quotas, and rate throttling. |
| Layout breakage during edits | Medium | Provide live preview, overflow indicators, and explicit layout warnings. |

---

## 10. Roadmap

1. **Phase 1:** Core PDF rendering using PDF.js.
2. **Phase 2:** Overlay engine and coordinate mapping system.
3. **Phase 3:** Fake text editing (non-OCR overlay-based editing).
4. **Phase 4:** Annotations, images, signatures, and page operations.
5. **Phase 5:** Export pipeline using pdf-lib with optional Ghostscript optimization.
6. **Phase 6:** OCR-assisted text detection and replacement.
7. **Phase 7:** Mobile UX optimization and touch interaction tuning.
8. **Phase 8:** Authentication, tenant isolation, and SaaS foundation.
9. **Phase 9:** Rate limiting, quotas, and subscription plan enforcement.
10. **Phase 10:** Performance optimization, caching, and rendering improvements.
11. **Phase 11:** Audit logs, usage analytics, and admin dashboards.
12. **Phase 12:** Performance profiling, benchmarking, and optimization against defined latency and render targets.
13. **Phase 13:** Unit Testing infrastructure (Jest for backend & frontend).

