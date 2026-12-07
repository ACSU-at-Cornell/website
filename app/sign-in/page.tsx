import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center bg-black px-4 pb-24 pt-32 text-white sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <SignInForm />
      </div>
    </main>
  );
}
