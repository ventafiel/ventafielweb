// "use client";

import React from "react";
import logoPalaPizza from "../../assets/img/LogoPalaPizza.png";

type HeaderPalapizzaProps = {
    sucursalName: string;
    tableNumber: number | null;
};

export default function HeaderPalapizza({ sucursalName, tableNumber }: HeaderPalapizzaProps) {
    return (
        <header className="shrink-0 rounded-2xl border border-black/[0.02] bg-white px-3 py-2 shadow-[0_2px_10px_rgba(0,0,0,0.025)] sm:px-4 sm:py-3">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-[53.29px] w-[66.023px] items-center justify-center shrink-0 overflow-hidden">
                        <img src={logoPalaPizza.src} alt="Palapizza" className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0 leading-tight">
                        <div className="text-[10px] sm:text-xs font-normal text-[#888888]">Sucursal</div>
                        <div className="text-sm sm:text-base font-semibold text-[#111111]">{sucursalName}</div>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 text-[#111111] shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="5.99967" cy="4.66667" r="2.66667" stroke="black" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M2 14V12.6667C2 11.1939 3.19391 10 4.66667 10H7.33333C8.80609 10 10 11.1939 10 12.6667V14" stroke="black" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M10.667 2.08594C11.8469 2.38805 12.6722 3.45126 12.6722 4.66927C12.6722 5.88728 11.8469 6.95049 10.667 7.2526" stroke="black" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14 13.9996V12.6663C13.993 11.456 13.1719 10.4022 12 10.0996" stroke="black" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            width: "42px",
                            alignSelf: "center",
                            color: "#000",
                            fontFamily: "Inter, sans-serif",
                            fontSize: "12px",
                            fontStyle: "normal",
                            fontWeight: 500,
                            lineHeight: "normal",
                        }}
                    >
                        Mesa {tableNumber ?? "?"}
                    </span>
                </div>
            </div>
        </header>
    );
}
