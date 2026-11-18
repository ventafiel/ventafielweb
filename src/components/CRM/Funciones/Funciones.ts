

export function limpiarHtml(textoHtml: string | undefined) {
    const temporal = document.createElement("div");
    temporal.innerHTML = textoHtml ?? "";

    return temporal.textContent || temporal.innerText || "";
  }
