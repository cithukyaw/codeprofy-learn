"use client";

import { useEffect, useRef } from "react";
import Quill from "quill";
import DOMPurify from "dompurify";
import "quill/dist/quill.snow.css";

type Props = {
  value: string;
  onChange: (html: string) => void;
  hasError?: boolean;
};

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ list: "ordered" }, { list: "bullet" }],
  ["blockquote", "code-block"],
  ["link"],
  ["clean"],
];

export default function QuillEditor({ value, onChange, hasError }: Props) {
  // Ref points to the OUTER wrapper — not the element Quill modifies.
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const quillRef    = useRef<Quill | null>(null);
  const onChangeRef = useRef(onChange);

  // Keep the callback ref fresh on every render so the Quill listener
  // always calls the latest onValueChange without needing to re-run the effect.
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    // Create a brand-new host element for Quill on every effect invocation.
    // This guarantees React Strict Mode's double-invocation starts from a
    // completely clean DOM each time (no leftover classes / siblings).
    const editorEl = document.createElement("div");
    wrapper.appendChild(editorEl);

    const quill = new Quill(editorEl, {
      theme: "snow",
      placeholder: "Write the course outline here…",
      modules: { toolbar: TOOLBAR_OPTIONS },
    });

    quillRef.current = quill;

    // Populate initial HTML *before* attaching the change listener.
    // dangerouslyPasteHTML loads content into both the DOM *and* Quill's
    // internal Delta, so the value survives any subsequent re-renders.
    // Sanitize HTML to prevent CVE-2025-15056 XSS vulnerability.
    if (value) {
      const sanitizedHtml = DOMPurify.sanitize(value);
      quill.clipboard.dangerouslyPasteHTML(sanitizedHtml);
    }

    quill.on("text-change", () => {
      const html = quill.root.innerHTML;
      // Sanitize HTML to prevent CVE-2025-15056 XSS vulnerability.
      const sanitizedHtml = DOMPurify.sanitize(html);
      onChangeRef.current(sanitizedHtml === "<p><br></p>" ? "" : sanitizedHtml);
    });

    return () => {
      quill.off("text-change");
      quillRef.current = null;
      // Wipe the entire wrapper: removes both .ql-toolbar AND .ql-container
      // (Quill inserts the toolbar as a sibling of editorEl inside wrapper,
      // so clearing editorEl's children alone would leave the toolbar behind).
      wrapper.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The wrapper is the only JSX element — Quill manages everything inside it.
  return (
    <div
      ref={wrapperRef}
      className={`quill-wrap overflow-hidden rounded-lg border transition-colors ${
        hasError
          ? "border-red-400 focus-within:border-red-500"
          : "border-slate-300 hover:border-slate-400 focus-within:border-slate-950"
      }`}
    />
  );
}
