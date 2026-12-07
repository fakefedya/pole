import { LoginForm } from "@/features/auth/components/login-form";
import { LoginPageHeader } from "./_components/page-header";

export function AdminLoginPage() {
  return (
    <main className="bg-background text-brand-charcoal flex min-h-dvh flex-col">
      <LoginPageHeader />
      <div className="flex w-full flex-1 items-start justify-center px-5 pt-8 pb-12 sm:px-6 sm:pt-12 lg:pt-16">
        <LoginForm />
      </div>
    </main>
  );
}

export { AdminLoginPage as default };
