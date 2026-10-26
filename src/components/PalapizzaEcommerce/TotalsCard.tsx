type TotalsCardProps = {
	subTotal?: number;
	itbis?: number;
	total?: number;
	propina?: number;
	buttonLabel?: string;
	onConfirm?: () => void;
	showButton?: boolean;
};

export default function TotalsCard({ buttonLabel, onConfirm, showButton = true, subTotal, itbis, total, propina }: TotalsCardProps) {
	const formatAmount = (value = 0) => `RD$${value.toFixed(2)}`;

	return (
		<section
			className="mt-5"
			style={{
				borderTop: "0.817px solid rgba(52, 60, 99, 0.08)",
				display: "flex",
				padding: "0 12px",
				flexDirection: "column",
				alignItems: "center",
				width: "100%",
			}}
		>
			<div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
					<span
						style={{
							color: "rgba(52, 60, 99, 0.50)",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 600,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						Subtotal
					</span>

					<span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
						<span style={{ color: "var(--primary, #0F7D40)", textDecoration: "line-through", fontFamily: "Mulish, sans-serif", fontSize: "13.064px" }}>RD$580</span>
						<span style={{ color: "var(--primary, #0F7D40)", fontFamily: "Mulish, sans-serif", fontSize: "13.064px", fontWeight: 600 }}>{formatAmount(subTotal)}</span>
					</span>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
					<span
						style={{
							color: "rgba(52, 60, 99, 0.50)",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 600,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						Propina
					</span>

					<span style={{ color: "#16A34A", fontFamily: "Mulish, sans-serif", fontSize: "13.064px", fontWeight: 600 }}>{formatAmount(propina)}</span>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
					<span
						style={{
							color: "rgba(52, 60, 99, 0.50)",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 600,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						Impuestos
					</span>

					<span
						style={{
							color: "var(--primary, #0F7D40)",
							textAlign: "right",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 600,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						{formatAmount(itbis)}
					</span>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
					<span
						style={{
							color: "var(--primary, #0F7D40)",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 900,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						Total
					</span>

					<span
						style={{
							color: "var(--primary, #0F7D40)",
							textAlign: "right",
							fontFamily: "Mulish, sans-serif",
							fontSize: "13.064px",
							fontStyle: "normal",
							fontWeight: 900,
							lineHeight: "120%",
							flex: "1 0 0",
							alignSelf: "stretch",
						}}
					>
						{formatAmount(total)}
					</span>
				</div>
			</div>

			{showButton ? (
				<button
					type="button"
					className="mt-8 h-[50px] w-full shadow-[0_8px_20px_rgba(255,59,48,0.18)]"
					onClick={onConfirm}
					style={{
						borderRadius: "6px",
						background: "var(--firth, #FE281D)",
						fontFamily: "Mulish, sans-serif",
						color: "var(--Ventafiel-mySecundaryColor, #FFF)",
						textAlign: "center",
						fontSize: "12px",
						fontStyle: "normal",
						fontWeight: 700,
						lineHeight: "170%",
						textTransform: "capitalize",
						height: "50px",
					}}
				>
					{buttonLabel}
				</button>
			) : null}
		</section>
	);
}
