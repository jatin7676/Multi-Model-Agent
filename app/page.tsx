'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

async function convertFilesToDataURLs(files: FileList) {
  return Promise.all(
    Array.from(files).map(
      file =>
        new Promise<{
          type: 'file';
          mediaType: string;
          url: string;
        }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              type: 'file',
              mediaType: file.type,
              url: reader.result as string,
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }),
    ),
  );
}

export default function Chat() {
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<FileList | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Light / dark theme toggle ---
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [mounted, setMounted] = useState(false);
  // Mark as mounted so the theme icon only renders client-side (avoids SSR hydration mismatch).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  // True while the request is in flight or tokens are streaming in.
  const isLoading = status === 'submitted' || status === 'streaming';
  // Show the "generating" bubble until the assistant starts producing text.
  const lastMessage = messages[messages.length - 1];
  const waitingForReply =
    isLoading &&
    (!lastMessage ||
      lastMessage.role !== 'assistant' ||
      !lastMessage.parts.some(p => p.type === 'text' && p.text.length > 0));

  const selectedFiles = files ? Array.from(files) : [];

  const clearFiles = () => {
    setFiles(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col min-h-screen w-full max-w-2xl mx-auto px-4">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between py-4 backdrop-blur bg-background/80 border-b border-black/10 dark:border-white/10">
        <h1 className="text-lg font-semibold tracking-tight">Multi-Modal Agent</h1>
        <button
          type="button"
          onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
          aria-label="Toggle light/dark mode"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          {!mounted ? (
            <span className="block h-[18px] w-[18px]" />
          ) : theme === 'dark' ? (
            // Sun
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          ) : (
            // Moon
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 py-6 space-y-4 pb-44">
        {messages.length === 0 && (
          <div className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-24">
            Start a conversation — ask a question, or attach an image or PDF.
          </div>
        )}

        {messages.map(m => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 whitespace-pre-wrap leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-sm'
                  : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 rounded-bl-sm'
              }`}
            >
              {m.parts.map((part, index) => {
                if (part.type === 'text') {
                  return <span key={`${m.id}-text-${index}`}>{part.text}</span>;
                }
                if (part.type === 'file' && part.mediaType?.startsWith('image/')) {
                  return (
                    <Image
                      key={`${m.id}-image-${index}`}
                      src={part.url}
                      width={500}
                      height={500}
                      alt={`attachment-${index}`}
                      className="rounded-lg mt-2 w-full h-auto"
                    />
                  );
                }
                if (part.type === 'file' && part.mediaType === 'application/pdf') {
                  return (
                    <iframe
                      key={`${m.id}-pdf-${index}`}
                      src={part.url}
                      className="rounded-lg mt-2 w-full h-[480px] bg-white"
                      title={`pdf-${index}`}
                    />
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}

        {/* Loading / generating indicator */}
        {waitingForReply && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-zinc-100 dark:bg-zinc-800 px-4 py-3">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500 animate-bounce" />
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Generating…
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      <form
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 pb-6 pt-2"
        onSubmit={async event => {
          event.preventDefault();
          if (isLoading) return;
          if (!input.trim() && selectedFiles.length === 0) return;

          const fileParts =
            files && files.length > 0
              ? await convertFilesToDataURLs(files)
              : [];

          sendMessage({
            role: 'user',
            parts: [{ type: 'text', text: input }, ...fileParts],
          });

          setInput('');
          clearFiles();
        }}
      >
        <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-background shadow-lg overflow-hidden">
          {/* Selected file chips */}
          {selectedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {selectedFiles.map((file, i) => (
                <span
                  key={`${file.name}-${i}`}
                  className="flex items-center gap-1.5 max-w-[200px] rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs text-zinc-700 dark:text-zinc-200"
                >
                  <span className="truncate">
                    {file.type === 'application/pdf' ? '📄' : '🖼️'} {file.name}
                  </span>
                </span>
              ))}
              <button
                type="button"
                onClick={clearFiles}
                className="rounded-full px-2 py-1 text-xs text-zinc-500 hover:text-red-500 transition-colors"
                aria-label="Clear attachments"
              >
                Clear
              </button>
            </div>
          )}

          <div className="flex items-end gap-2 p-2">
            {/* Upload button */}
            <label
              htmlFor="file-upload"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
              title="Attach image or PDF"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={event => {
                if (event.target.files && event.target.files.length > 0) {
                  setFiles(event.target.files);
                }
              }}
              multiple
              ref={fileInputRef}
            />

            {/* Text input */}
            <input
              className="flex-1 bg-transparent px-2 py-2 outline-none placeholder:text-zinc-400 disabled:opacity-60"
              value={input}
              placeholder={isLoading ? 'Generating response…' : 'Say something...'}
              onChange={e => setInput(e.target.value)}
              disabled={isLoading}
            />

            {/* Send button */}
            <button
              type="submit"
              disabled={isLoading || (!input.trim() && selectedFiles.length === 0)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={isLoading ? 'Generating' : 'Send message'}
            >
              {isLoading ? (
                // Spinner
                <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                // Send (paper plane)
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
