export default function OrderConfirm() {
    return (
        <div
            style={{
                display: "flex",
                width: "375px",
                padding: "31px 20px 25px 20px",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: "21px",
                background: "#FFF",
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    width: "112px",
                    height: "112px",
                    borderRadius: "9999px",
                    background: "#04A56A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="57" height="57" viewBox="0 0 57 57" fill="none">
                    <path d="M11.875 28.5L23.75 40.375L47.5 16.625" stroke="white" strokeWidth="4.95652" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>

            <p
                style={{
                    margin: "28px 0 0",
                    color: "#353535",
                    textAlign: "center",
                    fontFamily: "Mulish, sans-serif",
                    fontSize: "14px",
                    fontStyle: "normal",
                    fontWeight: 700,
                    lineHeight: "170%",
                    flex: "1 0 0",
                }}
            >
                Hemos recibido tu orden!
            </p>
        </div>
    );
}