import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/about")({ component: About });

function About() {
  return (
    <Shell>
      <section className="mx-auto grid max-w-6xl md:grid-cols-2">
        <img
          src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1400&q=80"
          alt="Someone working with devices on a desk"
          className="h-80 w-full object-cover md:h-full md:min-h-[32rem]"
        />
        <div className="px-5 py-12 md:px-12 md:py-16">
          <h1 className="font-display text-5xl tracking-tight md:text-6xl">Who we are</h1>
          <div className="mt-6 space-y-4 text-muted">
            <p>Ased picks phones, computers, watches, chargers, and content tools that are useful the day they arrive.</p>
            <p>You pay by mobile money. Send the screenshot on WhatsApp, we confirm it, and the order is with you in Accra within 72 hours.</p>
            <p>Delivery is free inside Accra only. Outside Accra, talk to us before you pay.</p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
