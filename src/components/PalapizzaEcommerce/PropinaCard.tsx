"use client";

import React, { useState } from "react";

type Props = {
    selectedTip: number;
    onChange: (tip: number) => void;
    onAddCustom?: () => void;
    onCloseCustom?: () => void;
    onCustomAmountChange?: (amount: number) => void;
    isCustomAmountOpen?: boolean;
};

const TIP_OPTIONS = [0, 5, 10, 15];

export default function PropinaCard({ selectedTip, onChange, onAddCustom, onCloseCustom, onCustomAmountChange, isCustomAmountOpen = false }: Props) {
    const [isSelectOtherCount, setIsSelectOtherCount] = useState(false);
    const [customAmount, setCustomAmount] = useState("");

    const handleCustomAmountChange = (value: string) => {
        const digitsOnly = value.replace(/[^\d]/g, "");

        if (!digitsOnly) {
            setCustomAmount("");
            onCustomAmountChange?.(0);

            return;
        }

        const formatted = new Intl.NumberFormat("es-DO").format(Number(digitsOnly));
        
        setCustomAmount(formatted);
        onCustomAmountChange?.(Number(digitsOnly));
    };

    return (
        <section
            className="mt-4"
            style={{
                borderRadius: "12px",
                background: "#F6F9F7",
                display: "flex",
                width: "100%",
                padding: "16px 15px",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "10px",
            }}
        >
            <div style={{ width: "100%" }}>
                <div
                    style={{
                        color: "#097639",
                        textAlign: "center",
                        fontFamily: "Mulish, sans-serif",
                        fontSize: "12px",
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: "170%",
                        textTransform: "capitalize",
                    }}
                >
                    Propina adicional (opcional)
                </div>

                <div
                    style={{
                        marginTop: "6px",
                        color: "rgba(115,115,115,0.67)",
                        textAlign: "center",
                        fontFamily: "Mulish, sans-serif",
                        fontSize: "10px",
                        fontStyle: "normal",
                        fontWeight: 700,
                        lineHeight: "170%",
                        textTransform: "capitalize",
                    }}
                >
                    El 10% de propina legal ya está incluido
                </div>
            </div>

            <div className="flex w-full gap-2">
                {TIP_OPTIONS.map((tip) => {
                    const active = selectedTip === tip;

                    return (
                        <button
                            key={tip}
                            type="button"
                            disabled={isCustomAmountOpen}
                            onClick={() => onChange(tip)}
                            style={{
                                display: "flex",
                                height: "34.539px",
                                padding: "9.163px 0",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: "7.049px",
                                flex: "1 0 0",
                                borderRadius: "12px",
                                background: active ? "#FF3B30" : "#FFF",
                                color: active ? "#FFFFFF" : "#0F7D40",
                                border: active ? "1px solid #FF3B30" : "1px solid #EDEDED",
                                fontFamily: "Mulish, sans-serif",
                                fontSize: "12px",
                                fontWeight: 700,
                                lineHeight: "170%",
                                cursor: isCustomAmountOpen ? "not-allowed" : "pointer",
                                opacity: isCustomAmountOpen ? 0.55 : 1,
                            }}
                        >
                            {tip}%
                        </button>
                    );
                })}
            </div>

            {isSelectOtherCount ? (
                <div
                    className="w-full rounded-[12px] border border-[#E5E7EB] bg-white px-3 py-3"
                    style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}
                >
                    <div
                        style={{
                            color: "#0F7D40",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "12px",
                            fontStyle: "normal",
                            fontWeight: 700,
                            lineHeight: "170%",
                            marginBottom: "8px",
                        }}
                    >
                        Ingresa un monto adicional
                    </div>

                    <div className="flex items-center rounded-[10px] border border-[#D9E3DC] bg-[#F9FBFA] px-3 py-2">
                        <span
                            style={{
                                color: "#0F7D40",
                                fontFamily: "Mulish, sans-serif",
                                fontSize: "12px",
                                fontStyle: "normal",
                                fontWeight: 800,
                                lineHeight: "170%",
                                marginRight: "8px",
                                whiteSpace: "nowrap",
                            }}
                        >
                            RD$
                        </span>

                        <input
                            type="text"
                            inputMode="numeric"
                            value={customAmount}
                            onChange={(event) => handleCustomAmountChange(event.target.value)}
                            placeholder="0"
                            className="w-full bg-transparent outline-none"
                            style={{
                                color: "#111827",
                                fontFamily: "Mulish, sans-serif",
                                fontSize: "14px",
                                fontStyle: "normal",
                                fontWeight: 700,
                                lineHeight: "170%",
                            }}
                        />
                    </div>
                </div>
            ) : null}

            <button
                type="button"
                className="mt-4 h-[43px] w-full rounded-[14px] border border-[#E5E7EB] bg-white"
                style={{
                    fontFamily: "Mulish, sans-serif",
                    color: "#0F7D40",
                    textAlign: "center",
                    fontSize: "12px",
                    fontStyle: "normal",
                    fontWeight: 600,
                    lineHeight: "170%",
                    textTransform: "capitalize",
                }}
                onClick={() => {
                    const nextValue = !isSelectOtherCount;

                    setIsSelectOtherCount(nextValue);

                    if (nextValue) {
                        onAddCustom?.();
                    } else {
                        onCloseCustom?.();
                        onCustomAmountChange?.(0);
                        setCustomAmount("");
                    }
                }}
            >
                {isSelectOtherCount ? "Ocultar Monto" : "Añadir Otra Cantidad"}
            </button>
        </section>
    );
}
