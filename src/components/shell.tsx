import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { SignedIn, UserButton } from "@/lib/auth/gates";
import { deskRole } from "@/lib/catalog.functions";
import { cartCount, useCart } from "@/lib/cart";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ASED_PHONE, ASED_PHONE_LABEL, callHref, whatsappHref } from "@/lib/money";

function OwnerDeskLink({ className, onClick }: { className: string; onClick?: () => void }) {
  const { user } = useCurrentUserState();
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsOwner(false);
      return;
    }
    let live = true;
    deskRole()
      .then((role) => {
        if (live) setIsOwner(role.isOwner);
      })
      .catch(() => {
        if (live) setIsOwner(false);
      });
    return () => {
      live = false;
    };
  }, [user]);

  if (!isOwner) return null;
  return (
    <Link to="/manage" className={className} onClick={onClick}>
      Desk
    </Link>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const lines = useCart((state) => state.lines);
  const toast = useCart((state) => state.toast);
  const clearToast = useCart((state) => state.clearToast);
  const count = cartCount(lines);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(clearToast, 2000);
    return () => window.clearTimeout(id);
  }, [toast, clearToast]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" className="font-display text-3xl italic leading-none tracking-tight">
            Ased
          </Link>
          <nav className="hidden items-center gap-8 text-sm md:flex">
            <Link to="/shop" className="hover:opacity-60">
              Shop
            </Link>
            <a href={callHref(ASED_PHONE)} className="hover:opacity-60">
              Call
            </a>
            <a
              href={whatsappHref(ASED_PHONE, "Hello Ased")}
              target="_blank"
              rel="noreferrer"
              className="hover:opacity-60"
            >
              WhatsApp
            </a>
            <Link to="/checkout" className="inline-flex items-center gap-2">
              Cart
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-ink text-xs text-paper">
                {count}
              </span>
            </Link>
            <SignedIn>
              <OwnerDeskLink className="hover:opacity-60" />
              <UserButton />
            </SignedIn>
          </nav>
          <div className="flex items-center md:hidden">
            <Link to="/checkout" aria-label="Cart" className="relative inline-flex size-11 items-center justify-center">
              <ShoppingBag className="size-5" />
              <span className="absolute top-1 right-1 inline-flex size-5 items-center justify-center rounded-full bg-ink text-xs text-paper">
                {count}
              </span>
            </Link>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-11 items-center justify-center"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="flex flex-col border-t border-line px-5 py-2 md:hidden">
            <Link to="/shop" className="py-3 text-lg" onClick={() => setOpen(false)}>
              Shop
            </Link>
            <a href={callHref(ASED_PHONE)} className="py-3 text-lg" onClick={() => setOpen(false)}>
              Call {ASED_PHONE_LABEL}
            </a>
            <a
              href={whatsappHref(ASED_PHONE, "Hello Ased")}
              target="_blank"
              rel="noreferrer"
              className="py-3 text-lg"
              onClick={() => setOpen(false)}
            >
              WhatsApp
            </a>
            <Link to="/checkout" className="py-3 text-lg" onClick={() => setOpen(false)}>
              Cart ({count})
            </Link>
            <SignedIn>
              <OwnerDeskLink className="py-3 text-lg" onClick={() => setOpen(false)} />
            </SignedIn>
          </div>
        )}
      </header>
      <main>{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm md:flex-row md:items-center md:justify-between md:px-8">
          <p className="font-display text-2xl italic">Ased</p>
          <p className="flex gap-4">
            <a href={callHref(ASED_PHONE)}>Call {ASED_PHONE_LABEL}</a>
            <a href={whatsappHref(ASED_PHONE, "Hello Ased")} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </p>
        </div>
      </footer>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-paper">
          {toast}
        </div>
      )}
    </div>
  );
}