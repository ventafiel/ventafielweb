"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Poppins } from "next/font/google";
import HeaderPalapizza from "@/components/PalapizzaEcommerce/HeaderPalapizza";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
    variable: "--font-poppins",
});
const panel =
    "rounded-[20px] border border-black/[0.05] bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.035)]";
const highlights = [
    { value: "food", label: "La comida" },
    { value: "service", label: "El servicio" },
    { value: "speed", label: "La rapidez" },
] as const;
type Highlight = (typeof highlights)[number]["value"];

export default function CalificarOrdenPage() {
    const router = useRouter();
    const params = useParams<{ lang?: string }>();
    const searchParams = useSearchParams();

    // Estado visual del formulario. No se guarda ni se envía la calificación.
    const [stars, setStars] = useState(0);
    const [selectedHighlights, setSelectedHighlights] = useState<Highlight[]>([]);
    const [comment, setComment] = useState("");

    // Conserva los parámetros del QR al regresar al pedido.
    const contextQuery = new URLSearchParams(searchParams.toString());
    contextQuery.delete("order");
    const query = contextQuery.toString();
    const basePath = "/" + (params.lang ?? "es") + "/palapizza-ecommerce";
    const suffix = query ? "?" + query : "";
    const orderPath = basePath + "/order-confirm-details" + suffix;

    const toggleHighlight = (value: Highlight) => {
        setSelectedHighlights((current) =>
            current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
        );
    };

    return (
        <div
            className={
                "pala-pizza-font " + poppins.variable + " min-h-dvh bg-[#f8f8f8] text-[#111111]"
            }
        >
            <div className="mx-auto w-full max-w-[640px] px-3 pb-8 pt-3 sm:px-4 sm:pt-5">
                <button
                    type="button"
                    onClick={() => router.push(orderPath)}
                    aria-label="Volver al pedido"
                    className="mb-2 flex h-7 w-7 items-center justify-center border-0 bg-transparent p-0"
                >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                            d="m15 18-6-6 6-6"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
                {/* Datos de muestra para el diseño; la conexión del pedido queda pendiente. */}
                <HeaderPalapizza sucursalName="Centro" tableNumber={5} />
                <h1 className="mb-3 mt-4 text-base font-bold">Calificar orden</h1>
                <form onSubmit={(event) => event.preventDefault()} className="space-y-4">
                    {/* Resumen de ejemplo del pedido. */}
                    <section className={panel} aria-label="Resumen del pedido">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-[10px] font-semibold text-[#287d00]">
                                ORDEN ENTREGADA
                            </span>
                            <span className="text-sm font-semibold tabular-nums">RD$3,262.72</span>
                        </div>
                        <p className="mb-0 mt-3 text-xs leading-snug text-black/60">
                            Bruschetta Pomodoro · Burrata Horneada
                            <br />
                            Pizza 1 ingrediente
                        </p>
                    </section>

                    {/* Selección de estrellas. */}
                    <section className={panel + " text-center"} aria-labelledby="experience-title">
                        <h2 id="experience-title" className="text-base font-bold">
                            ¿Cómo estuvo tu experiencia?
                        </h2>
                        <p className="mb-4 mt-3 text-xs text-black/60">
                            Tu opinión nos ayuda a mejorar.
                        </p>
                        <div
                            role="group"
                            aria-label="Calificación de 1 a 5 estrellas"
                            className="flex justify-between gap-2"
                        >
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-label={value + (value === 1 ? " estrella" : " estrellas")}
                                    aria-pressed={stars === value}
                                    onClick={() => setStars(value)}
                                    className="flex h-12 w-12 items-center justify-center rounded-lg border-0 bg-transparent p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#df1018]"
                                >
                                    <svg
                                        viewBox="0 0 32 32"
                                        className={
                                            "h-9 w-9 " +
                                            (value <= stars ? "text-[#e3a008]" : "text-[#777777]")
                                        }
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="m16 3.5 3.8 8 8.7 1.2-6.3 6.2 1.5 8.6-7.7-4.1-7.7 4.1 1.5-8.6-6.3-6.2 8.7-1.2Z"
                                            fill={value <= stars ? "currentColor" : "none"}
                                            stroke="currentColor"
                                            strokeWidth="1.4"
                                        />
                                    </svg>
                                </button>
                            ))}
                        </div>
                        <p className="mb-0 mt-4 text-[11px] text-black/60" aria-live="polite">
                            {stars
                                ? stars +
                                  (stars === 1
                                      ? " estrella seleccionada"
                                      : " estrellas seleccionadas")
                                : "Toca una estrella para calificar"}
                        </p>
                    </section>

                    {/* Aspectos destacados y comentario opcional. */}
                    <section className={panel} aria-labelledby="highlights-title">
                        <h2 id="highlights-title" className="text-sm font-bold">
                            ¿Qué te gustaría destacar?
                        </h2>
                        <p className="mb-3 mt-2 text-[11px] text-black/60">
                            Opcional · Puedes elegir más de una opción
                        </p>
                        <div className="flex gap-2">
                            {highlights.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    aria-pressed={selectedHighlights.includes(item.value)}
                                    onClick={() => toggleHighlight(item.value)}
                                    className={
                                        "min-w-0 flex-1 rounded-full border px-2 py-2 text-[11px] " +
                                        (selectedHighlights.includes(item.value)
                                            ? "border-[#df1018] bg-[#fff1f1] text-[#c80e16]"
                                            : "border-black/15 bg-white text-[#111111]")
                                    }
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </section>
                    <section className={panel}>
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <label htmlFor="rating-comment" className="text-sm font-bold">
                                Cuéntanos un poco más
                            </label>
                            <span className="text-[11px] text-black/60">Opcional</span>
                        </div>
                        <textarea
                            id="rating-comment"
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            maxLength={300}
                            rows={4}
                            placeholder="¿Qué te gustó o qué podemos mejorar?"
                            aria-describedby="comment-count"
                            className="block w-full resize-none rounded-lg border border-black/15 bg-white p-3 text-xs outline-none focus:border-[#df1018]"
                        />
                        <p
                            id="comment-count"
                            className="mb-0 mt-2 text-right text-[10px] text-black/60"
                        >
                            {comment.length}/300
                        </p>
                    </section>

                    {/* El envío queda pendiente de conectar. */}
                    <div className="text-center">
                        <button
                            type="submit"
                            disabled={!stars}
                            className="h-11 w-full rounded-full border-0 bg-[#df1018] text-sm font-semibold text-white hover:bg-[#c80e16] disabled:cursor-default disabled:bg-[#dedede] disabled:text-[#777777]"
                        >
                            Enviar calificación
                        </button>
                        <p role="status" className="mb-0 mt-3 text-[11px] text-black/60">
                            {stars
                                ? "Gracias por compartir tu experiencia."
                                : "Selecciona una calificación para continuar."}
                        </p>
                        <button
                            type="button"
                            onClick={() => router.push(orderPath)}
                            className="mt-3 border-0 bg-transparent text-xs font-semibold text-[#12552b]"
                        >
                            Omitir por ahora
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
