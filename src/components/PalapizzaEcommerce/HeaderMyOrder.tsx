import logoPalaPizza from "../../assets/img/LogoPalaPizza.png";

type HeaderMyOrderProps = {
	title?: string;
};

export default function HeaderMyOrder({ title = "Mi orden" }: HeaderMyOrderProps) {
	return (
		<header className="relative flex items-center justify-center py-10">
			<div className="absolute left-0 top-1/2 -translate-y-1/2">
				<img src={logoPalaPizza.src} alt="Palapizza" className="h-[60px] w-[78px] object-contain" />
			</div>
			<h1 className="translate-y-[-1px] text-[19px] font-extrabold leading-none text-[#111827]" style={{ fontFamily: "Mulish, sans-serif" }}>
				{title}
			</h1>
		</header>
	);
}
