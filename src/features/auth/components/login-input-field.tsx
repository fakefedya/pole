"use client";

import type { ComponentProps } from "react";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type LoginInputFieldProps = Omit<
  ComponentProps<typeof Input>,
  "id" | "type" | "placeholder" | "aria-invalid" | "aria-describedby"
> & {
  id: string;
  type: "email" | "password";
  label: string;
  error?: string;
};

export function LoginInputField({
  id,
  type,
  label,
  error,
  required,
  className,
  ...props
}: LoginInputFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className="gap-2">
      <div className="relative min-w-0">
        <Input
          {...props}
          id={id}
          type={type}
          required={required}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "peer text-brand-charcoal border-brand-neutral/50 h-14 rounded-xl bg-transparent px-4 pt-6 pb-2 text-base font-semibold md:text-base",
            "hover:border-brand-neutral focus:border-brand-terracota-accent focus:ring-brand-terracota/20 focus-visible:border-brand-terracota-accent focus-visible:ring-brand-terracota-accent/80 focus:ring-2 focus-visible:ring-2",
            "aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-invalid:focus:border-destructive aria-invalid:focus:ring-destructive/20 aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/20 aria-invalid:ring-1 aria-invalid:focus-visible:ring-1",
            "dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/20 motion-reduce:transition-none",
            className,
          )}
        />
        <Label
          htmlFor={id}
          className={cn(
            "absolute top-2 left-4 max-w-[calc(100%-2rem)] origin-left cursor-text gap-0 text-xs leading-4 font-semibold transition-[top,translate,font-size,color] duration-200 motion-reduce:transition-none",
            "peer-[:placeholder-shown:not(:focus)]:top-1/2 peer-[:placeholder-shown:not(:focus)]:-translate-y-1/2 peer-[:placeholder-shown:not(:focus)]:text-base",
            "peer-autofill:top-2 peer-autofill:translate-y-0 peer-autofill:text-xs peer-disabled:cursor-not-allowed",
            error
              ? "text-destructive"
              : "text-brand-charcoal/75 peer-focus:text-brand-terracota",
          )}
        >
          <span className="min-w-0 truncate">{label}</span>
          {required && (
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
          )}
        </Label>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
