# PRD — Multi-Modal Agent

## 1. Overview
A web-based chat agent that can understand and answer questions about **text, images, and PDFs**.
The user uploads one or more files (images / PDFs) alongside a text prompt, and the agent — powered
by **Google Gemini** — streams back a response that takes the attached files into account.

## 2. Goals
- Build a working chat interface with streaming responses.
- Support multi-modal input: plain text, images, and PDF documents.
- Use **Google Gemini directly** (own API key), not the Vercel AI Gateway.
- Keep the code provider-agnostic enough that swapping models is a one-line change.

## 3. Non-Goals
- Authentication / user accounts.
- Persisting chat history to a database.
- Audio or video input.
- Deployment / production hosting (local dev only for this guide).

## 4. Users
A developer or end-user who wants to ask natural-language questions about an image or a PDF
(e.g. "summarize this document", "what's in this picture?", "extract the table from page 2").

## 5. Functional Requirements
| # | Requirement |
|---|-------------|
| FR1 | User can type a text message and receive a streamed AI reply. |
| FR2 | User can attach one or more **images** (`image/*`) to a message. |
| FR3 | User can attach one or more **PDFs** (`application/pdf`) to a message. |
| FR4 | Uploaded files are shown inline in the chat (images rendered, PDFs in an iframe). |
| FR5 | The agent's reply reflects the content of the attached files. |
| FR6 | Conversation context (history) is sent with each request. |

## 6. Technical Requirements
- **Framework:** Next.js (App Router) — already scaffolded.
- **AI SDK:** `ai` v6 + `@ai-sdk/react` v3.
- **Provider:** `@ai-sdk/google` (Gemini), model `gemini-2.5-flash` (supports image + PDF input).
- **API key:** `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local` (added manually by the user).
- **File handling:** files converted to data URLs client-side via `FileReader`, sent in the
  message `parts` array.
- **Streaming:** `streamText` + `toUIMessageStreamResponse()` on the server; `useChat` on the client.

## 7. Architecture
```
Browser (app/page.tsx)
  │  useChat() + DefaultChatTransport
  │  files -> data URLs -> message.parts
  ▼
POST /api/chat (app/api/chat/route.ts)
  │  convertToModelMessages() -> streamText({ model: google('gemini-2.5-flash') })
  ▼
Google Gemini API  ──(streamed tokens)──▶  back to browser
```

## 8. Success Criteria
- Sending a text-only message returns a streamed reply. ✅
- Uploading an image + question returns an answer about the image. ✅
- Uploading a PDF + question returns an answer about the PDF. ✅
- App runs locally with `pnpm dev` and no console errors.

## 9. Out-of-the-box vs. Guide Differences
- The original guide uses the Vercel AI Gateway (`model: 'openai/gpt-4o'`).
  **We use Google Gemini directly** via `@ai-sdk/google`.
- The guide targets AI SDK v5; this project has **v6** — code is adapted accordingly.
