"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { LoginInputField } from "./login-input-field";
import { authClient } from "@/lib/auth/auth-client";
import { cn } from "cn";

const credentialsSchema = z.object({
  email: z.email("Укажите действительный email."),
  password: z.string().min(1, "Введите пароль."),
});

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const parsed = credentialsSchema.safeParse({
      email: email.trim(),
      password,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setPending(true);
    setErrors({});
    try {
      const result = await authClient.signIn.email({
        email: parsed.data.email,
        password,
        rememberMe: false,
      });
      if (result.error) {
        setErrors({
          password: "Неверные учётные данные или доступ заблокирован.",
        });
        toast.error("Не удалось войти.");
        return;
      }
      if (
        result.data &&
        "twoFactorRedirect" in result.data &&
        result.data.twoFactorRedirect
      ) {
        const otp = await authClient.twoFactor.sendOtp({ trustDevice: false });
        if (otp.error) {
          toast.error("Не удалось отправить код. Повторите попытку позже.");
          return;
        }
        router.replace("/dashboard/verify");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error("Ошибка соединения. Повторите попытку.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full min-w-0 max-w-md flex-col gap-5"
    >
      <h1 className="font-display mb-2 text-2xl leading-tight font-semibold sm:mb-3 sm:text-3xl">
        Привет! Войдите в личный кабинет STUDIO POLE
      </h1>
      <LoginInputField
        id="login-email"
        name="email"
        label="Электронная почта"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((v) => ({ ...v, email: "" }));
        }}
        error={errors.email}
      />
      <LoginInputField
        id="login-password"
        name="password"
        label="Пароль"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors((v) => ({ ...v, password: "" }));
        }}
        error={errors.password}
      />
      <Button
        type="submit"
        disabled={pending}
        className={cn(
          "bg-brand-charcoal text-brand-milk mt-3 h-14 w-full cursor-pointer rounded-xl text-base font-semibold sm:mt-4",
          "hover:bg-brand-charcoal/90 transition-colors duration-300",
        )}
      >
        {pending ? "Входим…" : "Войти"}
      </Button>
    </form>
  );
}
