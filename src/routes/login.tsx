import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    const result =
      mode === "in"
        ? await authClient.signIn.email({ email, password, callbackURL: "/manage" })
        : await authClient.signUp.email({ email, password, name: name || "Ased owner", callbackURL: "/manage" });
    setPending(false);
    if (result.error) {
      setError(result.error.message || "Could not sign in.");
      return;
    }
    window.location.assign("/manage");
  }

  return (
    <Shell>
      <div className="mx-auto max-w-sm px-5 py-16">
        <h1 className="font-display text-5xl tracking-tight">Owner sign in</h1>
        <p className="mt-3 text-muted">Shoppers do not need an account. This is only for the person who runs Ased.</p>
        <form className="mt-8 space-y-3" onSubmit={submit}>
          {mode === "up" && (
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="h-12 w-full rounded-full border border-ink bg-transparent px-4"
            />
          )}
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="h-12 w-full rounded-full border border-ink bg-transparent px-4"
          />
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="h-12 w-full rounded-full border border-ink bg-transparent px-4"
          />
          {error && <p className="text-sm text-muted">{error}</p>}
          <button type="submit" disabled={pending} className="h-12 w-full rounded-full bg-ink text-sm text-paper">
            {pending ? "Please wait" : mode === "in" ? "Sign in" : "Create owner account"}
          </button>
        </form>
        <button
          type="button"
          className="mt-4 text-sm underline"
          onClick={() => setMode(mode === "in" ? "up" : "in")}
        >
          {mode === "in" ? "First time? Create the owner account" : "Already have an account? Sign in"}
        </button>
        <div className="mt-8 space-y-2">
          {GROK_PROVIDERS.map((provider) => (
            <button
              key={provider.providerId}
              type="button"
              className="h-11 w-full rounded-full border border-ink text-sm"
              onClick={() => signIn(provider.providerId, { callbackURL: "/manage" })}
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
        <Link to="/" className="mt-8 inline-block text-sm text-muted">
          Back to the shop
        </Link>
      </div>
    </Shell>
  );
}
