"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, X } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { normalizeSearchText } from "@/lib/utils/search-text";

interface Option {
  label: string;
  value: string;
}

type SingleSelectProps = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  allowClear?: boolean;
  noBorder?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function SingleSelect({
  options,
  value,
  onChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  className = "",
  disabled = false,
  leftIcon,
  allowClear = true,
  noBorder = false,
  onOpenChange,
}: SingleSelectProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalizedSearchTerm = normalizeSearchText(searchTerm);
  const filteredOptions = options.filter((option) =>
    normalizeSearchText(option.label).includes(normalizedSearchTerm)
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectOption = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchTerm("");
  };

  const clearValue = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const selectedLabel = options.find((opt) => opt.value === value)?.label;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <div
          onClick={() => {
            if (!disabled) {
              setIsOpen(!isOpen);
              if (!isOpen) inputRef.current?.focus();
            }
          }}
          className={
            noBorder
              ? `flex items-center gap-2 p-3 transition-all min-h-[44px] ${
                  disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`
              : `flex min-h-[44px] items-center gap-2 rounded-lg border bg-card p-3 transition-all ${
                  disabled
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer border-input hover:border-primary/60"
                } ${isOpen ? "border-ring ring-2 ring-ring" : ""}`
          }
        >
          {leftIcon && (
            <span className="flex items-center text-muted-foreground">
              {leftIcon}
            </span>
          )}

          <div className="flex-1 flex items-center gap-2">
            {selectedLabel ? (
              <span className="text-sm text-foreground">{selectedLabel}</span>
            ) : (
              <span className="text-sm text-muted-foreground">
                {placeholder}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {allowClear && value && !disabled && (
              <button
                type="button"
                onClick={clearValue}
                className="rounded-full p-1 transition hover:bg-foreground/10"
                aria-label={t("common.clearSelection")}
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </div>
        </div>

        {isOpen && !disabled && (
          <div className="absolute left-0 right-0 top-full z-[100] mt-2 max-w-full rounded-lg border bg-popover text-popover-foreground shadow-xl">
            {/* Search input */}
            <div className="border-b p-3">
              <input
                ref={inputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-foreground transition-all placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Options list */}
            <ul className="max-h-64 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <li key={option.value}>
                    <button
                      type="button"
                      onClick={() => selectOption(option.value)}
                      // foreground/5: dark --popover, --muted and --accent are the same colour.
                      className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition ${
                        value === option.value
                          ? "bg-primary-subtle font-medium text-primary"
                          : "hover:bg-foreground/5 dark:hover:bg-foreground/10"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                          value === option.value
                            ? "border-primary bg-primary"
                            : "border-input bg-card"
                        }`}
                      >
                        {value === option.value && (
                          <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                        )}
                      </div>
                      {option.label}
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                  {t("common.noResults")}
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
