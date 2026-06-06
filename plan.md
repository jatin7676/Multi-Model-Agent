# Implementation Plan — Multi-Modal Agent

Built **phase by phase**. After each phase we both test before moving on.
Status legend: ⬜ not started · 🔄 in progress · ✅ done & tested

---

## Phase 0 — Setup & Dependencies  ✅
**Goal:** Project ready to use Google Gemini directly.

Steps:
1. Install the Google provider: `pnpm add @ai-sdk/google`.
2. Create `.env.local` with a placeholder:
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```
   > ⚠️ **User adds the real key manually.** `.env.local` is already git-ignored.
3. Confirm `ai` and `@ai-sdk/react` are present (they are).

**Test (you):** Confirm `pnpm dev` still starts the boilerplate app at http://localhost:3000.
**Test (me):** Verify package installed and `.env.local` exists.

---

## Phase 1 — Route Handler (server)  ✅
**Goal:** A `/api/chat` endpoint that talks to Gemini and streams a reply.

Steps:
1. Create `app/api/chat/route.ts`.
2. Use `streamText` with `google('gemini-2.5-flash')`.
3. Convert UI messages via `convertToModelMessages`.
4. Return `result.toUIMessageStreamResponse()`.
5. Set `export const maxDuration = 30`.

**Test (me):** Type-check / lint passes; curl/POST a simple message returns a stream.
**Test (you):** (after Phase 2 UI exists) — endpoint reachable.

---

## Phase 2 — Basic Chat UI (text only)  ✅
**Goal:** Working text chat with streaming in the browser.

Steps:
1. Replace `app/page.tsx` with a client component using `useChat` + `DefaultChatTransport`.
2. Render `messages` (text parts only) and a text input form.
3. Wire `sendMessage` on submit.

**Test (you):** Open http://localhost:3000, send a text message, see a streamed reply.
**Test (me):** Lint/type-check passes, no console errors in dev.

---

## Phase 3 — File Upload (images + PDFs)  ✅
**Goal:** Attach images/PDFs and have the agent understand them.

Steps:
1. Add `convertFilesToDataURLs` helper (FileReader → data URL).
2. Add file state + `fileInputRef`; reset after send.
3. Add `<input type="file" accept="image/*,application/pdf" multiple>` to the form.
4. Render file parts: images via `next/image`, PDFs via `<iframe>`.
5. Include file parts in `sendMessage`.

**Test (you):**
- Upload an **image** + question → answer about the image.
- Upload a **PDF** + question → answer about the PDF.
**Test (me):** Lint/type-check passes; parts render correctly.

---

## Phase 4 — Polish & Verify  ✅
**Goal:** Clean, error-free final state.

Steps:
1. Update `app/layout.tsx` metadata (title/description).
2. Final lint + build check (`pnpm lint`, `pnpm build`).
3. Update `README.md` with run instructions.
4. Mark all phases ✅ in this file.

**Test (you):** Full end-to-end run of text, image, and PDF.
**Test (me):** `pnpm build` succeeds.

---

## Notes / Decisions
- **Provider:** Google Gemini direct (`@ai-sdk/google`), model `gemini-2.5-flash`.
- **AI SDK v6:** `convertToModelMessages` returns a `Promise` — it **must be `await`ed** (TS errors otherwise).
- **Switching models later:** change one line in `route.ts` (e.g. `gemini-2.5-pro`).
