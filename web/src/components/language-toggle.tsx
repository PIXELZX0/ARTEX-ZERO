"use client";

import * as React from "react";

import { CheckIcon, Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES, type Locale, useLocale } from "@/lib/i18n/store";
import { cn } from "@/lib/utils";

const LABELS: Record<Locale, { name: string; badge: string }> = {
  en: { name: "English", badge: "EN" },
  ko: { name: "한국어", badge: "한" },
  zh: { name: "中文", badge: "中" },
};

type LanguageToggleProps = {
  className?: string;
};

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { locale, setLocale } = useLocale();

  const [applying, setApplying] = React.useState(false);

  const handleSelect = (target: Locale) => {
    // Write directly to localStorage in the shape expected by zustand persist
    const storageValue = JSON.stringify({ state: { locale: target }, version: 0 });
    try {
      window.localStorage.setItem("artex-locale", storageValue);
    } catch (_e) {
      // ignore storage errors (e.g., in non-browser env)
    }
    setLocale(target);
    setApplying(true);
    // Reload once
    window.location.reload();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Switch language"
          className={cn(
            "relative dark:aria-expanded:bg-transparent dark:hover:aria-expanded:bg-transparent",
            className,
          )}
          disabled={applying}
        >
          <Languages className="size-4" />
          <span
            className={cn(
              "pointer-events-none absolute -right-0.5 -bottom-0.5 rounded border border-foreground/20 bg-foreground px-0.5 font-semibold text-[9px] text-background leading-none",
            )}
          >
            {LABELS[locale].badge}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" data-no-i18n>
        {LOCALES.map((code) => (
          <DropdownMenuItem key={code} onSelect={() => handleSelect(code)} inset>
            {LABELS[code].name}
            {locale === code && <CheckIcon className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
