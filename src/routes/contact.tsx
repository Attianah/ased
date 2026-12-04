import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { getCatalog } from "@/lib/catalog.functions";
import { ASED_PHONE_LABEL, callHref, whatsappHref } from "@/lib/money";

export const Route = createFileRoute("/contact")({
  loader: () => getCatalog(),
  component: Contact,
});

function Contact() {
  const { pay } = Route.useLoaderData();
  const [sentNote, setSentNote] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = `Hello Ased, this is ${form.get("first")} ${form.get("last")} (${form.get("email")}).\n\n${form.get("message")}`;
    if (!pay.whatsappNumber) {
      setSentNote("The owner has not published a WhatsApp number yet. Try again after they set it on the Owner page.");
      return;
    }
    window.location.assign(whatsappHref(pay.whatsappNumber, text));
  }

  return (
    <Shell>
      <section className="mx-auto max-w-xl px-5 py-14">
        <h1 className="font-display text-5xl leading-[0.95] tracking-tight">
          Got a tech idea?
          <br />
          Let’s chat.
        </h1>
        <p className="mt-4 text-muted">
          Call {ASED_PHONE_LABEL} or send a note on WhatsApp.
        </p>
        <p className="mt-3 flex gap-4 text-sm">
          <a href={callHref(pay.whatsappNumber || "0206238329")} className="underline">
            Call
          </a>
          <a href={whatsappHref(pay.whatsappNumber || "0206238329", "Hello Ased")} target="_blank" rel="noreferrer" className="underline">
            WhatsApp
          </a>
        </p>
        <form className="mt-8 space-y-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required name="first" placeholder="First name" className="h-12 rounded-full border border-ink bg-transparent px-4" />
            <input required name="last" placeholder="Last name" className="h-12 rounded-full border border-ink bg-transparent px-4" />
          </div>
          <input required type="email" name="email" placeholder="Email" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
          <textarea required name="message" placeholder="Message" className="min-h-32 w-full rounded-2xl border border-ink bg-transparent px-4 py-3" />
          <button type="submit" className="rounded-full bg-ink px-8 py-3 text-sm text-paper">
            Send on WhatsApp
          </button>
          {sentNote && <p className="text-sm text-muted">{sentNote}</p>}
        </form>
      </section>
    </Shell>
  );
}
