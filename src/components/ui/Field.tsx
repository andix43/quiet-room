import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { innerSurface, useTone } from "./tone";

const shared =
  "w-full rounded-[var(--radius-inner)] border-0 px-4 py-3 text-ink placeholder:text-slate/70";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input className={`${shared} ${innerSurface(useTone())} ${className}`} {...rest} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", ...rest } = props;
  return (
    <textarea className={`${shared} ${innerSurface(useTone())} resize-y leading-relaxed ${className}`} {...rest} />
  );
}

export function Label({ children, htmlFor }: { children: string; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block font-label text-[13px] font-medium tracking-wide uppercase text-slate">
      {children}
    </label>
  );
}
