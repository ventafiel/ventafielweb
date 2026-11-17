"use client";

import React from "react";

type Props = {
    placeholder?: string;
    className?: string;
    value?: string;
    onChange?: (value: string) => void;
};

export default function SearchFilter({ placeholder = "Explorar menú", className = "", value = "", onChange }: Props) {
    return (
        <div className={`${className} shrink-0 flex gap-3`}>
            <label
                className="flex-1 min-w-0"
                style={{
                    display: "flex",
                    height: "38px",
                    padding: "6px 11px",
                    alignItems: "center",
                    gap: "6.958px",
                    flex: "1 0 0",
                    borderRadius: "22px",
                    background: "#ffffff",
                    boxShadow: "0 1px 6px rgba(0,0,0,0.025)",
                }}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 text-[#287d00]">
                    <path d="M10.5 18C14.6421 18 18 14.6421 18 10.5C18 6.35786 14.6421 3 10.5 3C6.35786 3 3 6.35786 3 10.5C3 14.6421 6.35786 18 10.5 18Z" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <input
                    type="search"
                    placeholder={placeholder}
                    aria-label={placeholder}
                    value={value}
                    onChange={(event) => onChange?.(event.target.value)}
                    className="w-full min-w-0 border-0 bg-transparent p-0 text-[#838383] text-[13px] font-normal leading-none outline-none placeholder:text-[#838383] placeholder:opacity-100"
                    style={{ fontFamily: "Mulish, sans-serif" }}
                />
            </label>

            <button
                type="button"
                aria-label="Filtrar menu"
                className="flex items-center shrink-0 text-[#287d00]"
                style={{
                    display: "flex",
                    height: "38px",
                    padding: "6px 9px",
                    alignItems: "center",
                    gap: "6.958px",
                    borderRadius: "8px",
                    border: "1px solid #A4CDB6",
                    background: "#ffffff",
                }}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 5H21L14 13V19L10 21V13L3 5Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden sm:inline">Filtrar</span>
            </button>
        </div>
    );
}
