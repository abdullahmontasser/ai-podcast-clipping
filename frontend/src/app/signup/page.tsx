"use server";

import { redirect } from "next/navigation";
import { BrandMark } from "~/components/brand-mark";
import { SignupForm } from "~/components/signup-form";
import { auth } from "~/server/auth";

export default async function Page() {
  const session = await auth();

  if (session) {
    redirect("/dashboard"); 
  }

  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background studio-grid">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
        <BrandMark href="/" />
      </header>
      <main className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <SignupForm />
        </div>
      </main>
    </div>
  );
}
