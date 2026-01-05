# PDFixly Technical Roadmap & Task List

This document outlines the granular technical tasks for implementing PDFixly, strictly following the PRD phases.

Legend:
- `REQ-xx`: Traceable Functional Requirement ID
- `[ ]`: Pending
- `[x]`: Completed

---

## Phase 1: Core PDF Rendering
**Goal**: Establish a performant PDF viewing foundation using React and PDF.js.
**Related Requirements**: REQ-10, REQ-12, REQ-13

- [x] **1.1. Project Initialization**
  - Initialize React project with Vite, TypeScript, and Tailwind CSS.
  - Configure ESLint + Prettier according to Coding Rules.
  - Set up directory structure (src/components, src/hooks, etc.).
- [x] **1.2. PDF.js Integration**
  - Install `pdfjs-dist`.
  - Configure Web Worker for off-main-thread rendering.
  - Create `<PDFViewer>` component.
- [x] **1.3. Document Loading & State**
  - Implement Redux slice for document state (current page, total pages, zoom level).
  - Build file uploader (drag & drop) to load local PDF into Viewer (Client-side initially).
- [x] **1.4. Zoom & Pan Controls** (REQ-10)
  - Implement Zoom controls (In, Out, Reset).
  - Implement Pan drag behavior for the canvas container.
  - Implement "Fit to Width" and "Fit to Page" modes.
- [x] **1.5. Virtualization / Lazy Loading** (REQ-12)
  - Implement logic to only render visible pages + buffer.
  - Handle scrolling performance.

## Phase 2: Overlay Engine & Coordinate System
**Goal**: Create the visual layer where edits will live, synchronized with the PDF canvas.
**Related Requirements**: REQ-13, REQ-15

- [x] **2.1. Coordinate System Utility** (REQ-13)
  - Create utility to convert between PDF Points (72 DPI) and CSS Pixels (View).
  - Handle coordinate scaling based on current Zoom level.
- [x] **2.2. Overlay Container** (REQ-15)
  - Create an absolute positioned `<div>` layer on top of each PDF page canvas.
  - Ensure overlay layer resizes exactly matches the canvas.
- [x] **2.3. Bounding Box Rendering**
  - Implement rendering of test bounding boxes via the state.
  - Verify alignment of boxes when zooming/resizing window.

## Phase 3: Fake Text Editing (Overlay-Based)
**Goal**: Allow users to "edit" text by masking original and overlaying new text.
**Related Requirements**: REQ-14, REQ-16, REQ-17, REQ-18

- [x] **3.1. Text Selection Interaction** (REQ-14)
  - Extract text items/rects from PDF.js `getTextContent`.
  - Render invisible interactive headers over text lines.
  - Handle click events to trigger "Edit Mode".
- [x] **3.2. Visual Masking** (REQ-16)
  - Implement "Whiteout" mechanism: Place an opaque background rectangle over the original text bbox.
- [x] **3.3. Text Input Component** (REQ-17)
  - Create `<EditableTextField>` component.
  - Bind to Redux state (Edit Instructions).
  - Implement Font Family, Size, Color pickers.
- [x] **3.4. Overflow Handling** (REQ-18)
  - Implement `overflowMode` logic:
    - Clip (CSS explicit height/hiddden).
    - Scale-to-fit (calculate font size transform).
    - Grow (expand box height).

## Phase 4: Annotations & Page Operations
**Goal**: Add enhancing features and page management.
**Related Requirements**: REQ-24 to REQ-35

- [x] **4.1. Annotation Tools (UI)**
  - Create Toolbar for: Text Box, drawing, image, shape.
  - *Note: Focused on Property Panel for Text Editing first as per Phase 3 context.*
- [x] **4.2. Undo/Redo System** (REQ-22)
  - Implement Redux history (past/present/future) in `editorSlice`.
  - Add Undo/Redo buttons to Toolbar.
- [x] **4.3. Delete/Reset Action** (REQ-21)
  - Implement delete action in Property Panel.
  - Ensure state updates correctly.

## Phase 5: Export Pipeline
**Goal**: Backend generation of the final PDF.
**Related Requirements**: REQ-36, REQ-37, REQ-38

- [x] **5.1. Backend Setup**
  - Initialize Node.js/Express project structure.
  - Setup `pdf-lib` and `sharp`.
- [x] **5.2. Edit Instruction Processing**
  - Create logic to parse frontend "Edit Instructions" (JSON).
  - Map frontend coordinates to backend PDF coordinates.
- [x] **5.3. PDF Flattening** (REQ-37)
  - Implement drawing white rectangles over original text.
  - Implement drawing new text/images/paths using `pdf-lib`.
- [x] **5.4. Export API Endpoint**
  - [x] Create `POST /api/export`.
  - [x] Handle file upload or reference + instructions payload.
  - [x] Return generated PDF stream. (Direct URL used to bypass Proxy)

## Phase 6: OCR Integration
**Goal**: Extend editing to scanned docs.
**Related Requirements**: REQ-19 to REQ-23

- [x] **6.1. OCR Service Setup**
  - Install `tesseract.js` in client.
  - Create `OCRWorker` wrapper for clean API.
- [x] **6.2. OCR Helper**
  - Create `normalizeOCRData` util to convert Tesseract `Word` -> `SelectableRect` (bbox + text).
  - Implement confidence filtering.
- [x] **6.3. Frontend OCR Trigger** (REQ-19)
  - Add "Run OCR" button.
  - Implement logic to capture Page `canvas` -> DataURL.
  - Implement visual loading state during OCR.
- [x] **6.4. Text Integration** (REQ-20)
  - Dispatch extracted rects to `PDFPage` state.
  - Ensure overlay layer renders new OCR-derived items.

## Phase 7: Mobile Optimization
**Goal**: Touch-friendly UX.
**Related Requirements**: REQ-11, REQ-210

- [x] **7.1. Touch Gestures** (REQ-11)
  - Integrate `Hammer.js` or React equivalent.
  - Setup pinch-to-zoom logic specifically for mobile.
- [x] **7.2. Responsive UI** (REQ-210)
  - Mobile-specific toolbar layout (bottom sheet or floating).
  - Ensure hit targets are >= 44px.

## Phase 8: Auth & SaaS Foundation
**Goal**: Multi-tenancy and User Management.
**Related Requirements**: REQ-01 to REQ-05

- [x] **8.1. Database Schema**
  - Setup MySQL & Sequelize.
  - Define `User`, `Tenant`, `Document` models.
- [x] **8.2. Authentication API** (REQ-01, REQ-02)
  - Implement Register/Login endpoints.
  - Implement BCrypt password hashing.
  - Implement JWT issuance (REQ-03).
- [x] **8.3. Tenant & User Isolation** (REQ-04)
  - Add `tenant_id` and `user_id` to all resource queries.
  - Implement Middleware to enforce tenant ownership.
  - Ensure Users only access their own documents (unless shared).
- [x] **8.4. Frontend Auth UI**
  - Implement Login Page (`/login`).
  - Implement Register Page (`/register`).
  - Create Auth Context/Slice (manage JWT, user state).
  - Protect `/dashboard` and `/editor/:id` routes with `RequireAuth` component.
- [x] **8.5. Team Management**
  - Backend: Implement Invite/Add User to Tenant API.
  - Frontend: Create Team Management Page (List Users, Add User Form).

## Phase 9: Rate Limiting & Quotas
**Goal**: Prevent abuse and enforce plans.
**Related Requirements**: REQ-05, REQ-225

- [x] **9.1. Anonymous Limits** (REQ-05)
  - Track anonymous usage (IP/Session based).
  - Limit file uploads/day for non-users.
- [x] **9.2. Rate Limiting Middleware**
  - Setup node-cache.
  - Implement sliding window rate limiter for API endpoints.

## Phase 10: Performance Optimization
**Goal**: Meet latency targets.
**Related Requirements**: Section 8.1

- [x] **10.1. Caching**
  - Implement node-cache for expensive operations.
- [x] **10.2. Bundle Optimization**
  - Analyze and split chunks (Lazy load Export modules).

## Phase 11: Admin Dashboard & Ops
**Goal**: Internal management and production readiness.

- [x] **11.1. Admin Portal**
  - Create `/admin` route (Super Admin access only).
  - **Tenant Management**: List all tenants, view basic stats (user count, doc count).
  - **Actions**: Suspend/Ban Tenant, Reset Quotas.
- [x] **11.2. Logging & Monitoring**
  - Setup Winston logger (file/transport-based).
  - Simple System Stats View (Disk usage).
- [x] **11.3. Unit Testing**
  - [x] **Backend coverage**: AuthController edge cases (400/409 Register, 401 Login, 500 Errors) & `/me` endpoint.
  - [x] **Frontend Logic**: `authSlice` async thunk states (pending/fulfilled/rejected) and persistence.
  - [x] **Frontend UI**: Component interaction testing (Loading states, Error alerts) for Login/Register.

## Phase 12: AI Integration & Custom Fonts
**Goal**: Integrate Gemini for intelligent font detection and robust font management.
**Related Requirements**: REQ-39 (AI), REQ-CustomFonts

- [x] **12.1. AI Font Detection**
  - Integrate Google Gemini 2.5 Flash.
  - Implement `GeminiService` to analyze document images/PDFs.
  - Return structured JSON with font names and confidence levels.
- [x] **12.2. Custom Font Management**
  - Update `FontService` to handle font file uploads (`.ttf`, `.otf`, `.woff`).
  - Implement tenant-isolated storage (`uploads/:tenantId/fonts`).
  - Map Standard PDF Fonts (Arial -> Helvetica, Times New Roman -> Times-Roman).
