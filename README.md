# Multi-Modal Agent

A Next.js chat agent that understands **text, images, and PDFs**, powered by **Google Gemini**
through the [AI SDK](https://sdk.vercel.ai/).

Upload one or more images / PDFs alongside a prompt and the agent streams back a response that
takes the attached files into account.

## Tech Stack
- **Next.js** (App Router) + **React 19** + **Tailwind CSS v4**
- **AI SDK v6** (`ai`, `@ai-sdk/react`)
- **`@ai-sdk/google`** — Google Gemini (`gemini-2.5-flash`)

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create `.env.local` and add your Google Gemini API key
   (get one at https://aistudio.google.com/apikey):
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```

3. Run the dev server:
   ```bash
   pnpm dev
   ```

4. Open http://localhost:3000 and start chatting. Use the file picker to attach
   images (`image/*`) or PDFs (`application/pdf`).

## Project Structure
| Path | Purpose |
|------|---------|
| `app/api/chat/route.ts` | Server route — streams Gemini responses via `streamText`. |
| `app/page.tsx` | Chat UI — `useChat`, file upload, message rendering. |
| `prd.md` | Product requirements. |
| `plan.md` | Phase-by-phase implementation plan. |

## Switching Models / Providers
Change a single line in `app/api/chat/route.ts`:
```ts
// Gemini Pro for harder tasks
model: google('gemini-2.5-pro'),
```
Or swap providers entirely (e.g. install `@ai-sdk/anthropic` / `@ai-sdk/openai`) — the rest of
the code stays the same.
