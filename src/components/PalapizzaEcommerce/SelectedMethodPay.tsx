"use client";

import React from "react";

type SelectedMethodPayProps = {
  onClose?: () => void;
  paymentMethod: "card" | "cash" | null;
  onSelectMethod: (method: "card" | "cash") => void;
};

export default function SelectedMethodPay({ onClose, paymentMethod, onSelectMethod }: SelectedMethodPayProps) {
  const containerStyle: React.CSSProperties = {
    display: "flex",
    width: "375px",
    padding: "31px 20px 25px 20px",
    flexDirection: "column",
    alignItems: "center",
    borderRadius: "30px 30px 0 0",
    background: "#FFF",
  };

  const cardBaseStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: "82px",
    borderRadius: "20px",
    padding: "20px 20px 20px 18px",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    color: "#242424",
    textAlign: "center",
    fontFamily: "Mulish, sans-serif",
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 700,
    lineHeight: "170%",
  };

  const checkWrapperStyle: React.CSSProperties = {
    width: "20px",
    height: "20px",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const renderSelectedCheck = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7.5" fill="#FE281D" stroke="#ED2127" strokeOpacity="0.9" strokeWidth="0.869702" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 10.0007L9.16667 11.6673L12.5 8.33398" stroke="white" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  const renderUnselectedCheck = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7.5" stroke="#ED2127" strokeOpacity="0.9" strokeWidth="0.869702" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 10.0007L9.16667 11.6673L12.5 8.33398" stroke="#ED2127" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
        <h3
          style={{
            margin: 0,
            color: "#353535",
            fontFamily: "Mulish, sans-serif",
            fontSize: "14px",
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: "170%",
            flex: "1 0 0",
          }}
        >
          Seleccionar método de pago
        </h3>
        {/* Close icon placeholder */}
        <button type="button" aria-label="Cerrar" onClick={onClose} style={{ background: "transparent", border: "none", padding: 8, marginLeft: 12, cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6 6L18 18" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div style={{ width: "100%", marginTop: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <button
          type="button"
          onClick={() => onSelectMethod("card")}
          style={{
            ...cardBaseStyle,
            background: paymentMethod === "card" ? "#FFC6C6" : "#EDEDED",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px", minWidth: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43" fill="none" style={{ width: "42.5px", height: "42.5px", flexShrink: 0 }}>
              <path d="M5.3125 14.166C5.3125 11.232 7.69099 8.85352 10.625 8.85352H31.875C34.809 8.85352 37.1875 11.232 37.1875 14.166V28.3327C37.1875 31.2667 34.809 33.6452 31.875 33.6452H10.625C7.69099 33.6452 5.3125 31.2667 5.3125 28.3327V14.166Z" fill="#FE281D" />
              <path fillRule="evenodd" clipRule="evenodd" d="M5.3125 17.7077H37.1875H5.3125Z" fill="#FE281D" />
              <path fillRule="evenodd" clipRule="evenodd" d="M12.3958 26.5618H12.4135H12.3958Z" fill="#FE281D" />
              <path fillRule="evenodd" clipRule="evenodd" d="M19.4792 26.5618H23.0208H19.4792Z" fill="#FE281D" />
              <path d="M5.3125 17.7077H37.1875M12.3958 26.5618H12.4135M19.4792 26.5618H23.0208M10.625 33.6452H31.875C34.809 33.6452 37.1875 31.2667 37.1875 28.3327V14.166C37.1875 11.232 34.809 8.85352 31.875 8.85352H10.625C7.69099 8.85352 5.3125 11.232 5.3125 14.166V28.3327C5.3125 31.2667 7.69099 33.6452 10.625 33.6452Z" stroke="#B20900" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            <span style={labelStyle}>Pago por tarjeta</span>
          </div>

          <span style={checkWrapperStyle}>{paymentMethod === "card" ? renderSelectedCheck() : renderUnselectedCheck()}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectMethod("cash")}
          style={{
            ...cardBaseStyle,
            background: paymentMethod === "cash" ? "#FFC6C6" : "#EDEDED",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px", minWidth: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43" fill="none" style={{ width: "42.5px", height: "42.5px", flexShrink: 0 }}>
              <rect x="12.3955" y="15.9375" width="24.7917" height="17.7083" rx="2.46416" stroke="#ED2127" strokeWidth="1.84812" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24.7917" cy="24.7917" r="3.54167" stroke="#ED2127" strokeWidth="1.84812" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M30.1042 15.9368V12.3952C30.1042 10.4392 28.5185 8.85352 26.5625 8.85352H8.85417C6.89816 8.85352 5.3125 10.4392 5.3125 12.3952V23.0202C5.3125 24.9762 6.89816 26.5618 8.85417 26.5618H12.3958" stroke="#ED2127" strokeWidth="1.84875" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            <span style={labelStyle}>Pago en efectivo</span>
          </div>

          <span style={checkWrapperStyle}>{paymentMethod === "cash" ? renderSelectedCheck() : renderUnselectedCheck()}</span>
        </button>
      </div>

      <p
        style={{
          margin: "40px 0 0",
          color: "#C0C0C0",
          textAlign: "center",
          fontFamily: "Mulish, sans-serif",
          fontSize: "14px",
          fontStyle: "normal",
          fontWeight: 600,
          lineHeight: "170%",
        }}
      >
        Al seleccionar pago en tarjeta se le facilitara la terminal de pago
      </p>
    </div>
  );
}