import React from "react";
import { cn } from "../../lib/cn";

export type NavItemSpec = {
  label: string;
  href: string;
  icon?: React.ReactNode;
  exact?: boolean;
  active?: boolean;
};

export function TopNav({
  logo,
  items = [],
  cta,
  right,
}: {
  logo: React.ReactNode;
  items?: NavItemSpec[];
  cta?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="h-14 md:h-16 flex items-center justify-between py-16">
      <div className="flex items-center gap-3">
        {logo}
        <nav className="hidden sm:flex items-center gap-1">
          {items.map((it) => (
            <a
              key={it.href}
              href={it.href}
              data-active={it.active ? "true" : undefined}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium text-muted hover:text-foreground transition-colors",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                "data-[active=true]:bg-surface-2 data-[active=true]:text-foreground",
              )}
              aria-current={it.active ? "page" : undefined}
            >
              <span className="inline-flex items-center gap-2">
                {it.icon}
                {it.label}
              </span>
            </a>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <a href={items[3].href} >
          {cta}
          {right}
        </a>
      </div>
    </div>
  );
}
