"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type FieldProps = Omit<ComponentProps<"input">, "name" | "id"> & {
  name: string;
  label: string;
  /** The message from the server for this field (cleared as soon as the person types again). */
  serverError?: string;
  /** Checks the value when the person leaves the field; returns a message or null. */
  check?: (value: string) => string | null;
  /** Always-visible help under the field when there is no error. */
  hint?: string;
  /** Something beside the label (the "Forgot password?" link). */
  aside?: ReactNode;
  /** A control laid over the right end of the input (the Show/Hide button). */
  endSlot?: ReactNode;
};

const inputClass = "nk-field h-12 w-full rounded-sm px-4 text-base aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-destructive)]";

/**
 * A labelled field. The line under it always exists (it holds the hint or the error), so a message
 * appearing never pushes the form down. Errors are tied to the field with aria-describedby and read out
 * by screen readers (role="alert").
 */
export function TextField({ name, label, serverError, check, hint, aside, endSlot, type = "text", onBlur, onChange, className = "", ...rest }: FieldProps) {
  const id = useId();
  const [local, setLocal] = useState<string | null>(null);
  // A new server message shows until the person edits the field.
  const [dismissed, setDismissed] = useState<string | undefined>();
  const error = local ?? (serverError && serverError !== dismissed ? serverError : null);
  const note = `${id}-note`;

  return (
    // The bottom padding keeps a hint clear of the next field's label.
    <div className="pb-1.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
        {aside}
      </div>
      <div className="relative">
      <TextControl
        id={id}
        name={name}
        type={type}
        spellCheck={type === "email" ? false : undefined}
        invalid={Boolean(error)}
        describedBy={note}
        className={className}
        onBlur={(event) => {
          setLocal(check ? check(event.currentTarget.value) : null);
          onBlur?.(event);
        }}
        onChange={(event) => {
          if (local) setLocal(null);
          if (serverError) setDismissed(serverError);
          onChange?.(event);
        }}
        {...rest}
      />
      {endSlot}
      </div>
      <p id={note} role={error ? "alert" : undefined} className={`mt-1.5 min-h-5 text-sm leading-5 ${error ? "text-destructive" : "text-ink-muted"}`}>
        {error ?? hint ?? ""}
      </p>
    </div>
  );
}

function TextControl({ invalid, describedBy, className, ...props }: ComponentProps<"input"> & { invalid: boolean; describedBy: string }) {
  return <input {...props} aria-invalid={invalid} aria-describedby={describedBy} className={`${inputClass} ${className}`} />;
}

/** A password field with a Show/Hide button (a button, so keyboard and screen-reader users can use it too). */
export function PasswordField(props: Omit<FieldProps, "type" | "endSlot">) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      className="pr-14"
      endSlot={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute top-0.5 right-0.5 text-ink-muted hover:text-ink"
        >
          {shown ? <EyeOffIcon aria-hidden="true" className="size-5" /> : <EyeIcon aria-hidden="true" className="size-5" />}
        </Button>
      }
    />
  );
}

/** The whole-form message (wrong password, rate limit). It gets focus when it appears so it is read out. */
export function FormError({ message, ref }: { message?: string; ref?: React.Ref<HTMLParagraphElement> }) {
  return (
    <div className="min-h-12">
      {message && (
        <p ref={ref} tabIndex={-1} role="alert" className="rounded-sm bg-destructive/10 px-4 py-3 text-sm leading-5 text-ink outline-none ring-1 ring-destructive/50">
          {message}
        </p>
      )}
    </div>
  );
}

/** The submit ticket. Shows progress while waiting (and says so with aria-busy and the progress cursor). */
export function SubmitButton({ pending, children, pendingLabel = "One moment…", disabled }: { pending: boolean; children: ReactNode; pendingLabel?: string; disabled?: boolean }) {
  return (
    <Button type="submit" aria-busy={pending} aria-disabled={pending || disabled || undefined} onClick={(event) => (pending || disabled) && event.preventDefault()} className="w-full">
      {pending ? pendingLabel : children}
    </Button>
  );
}
