export type DetailOption = {
    id?: number;
    product_id: number;
    product_name: string;
    combo_item_id: number;
    combo_id: number;
    lst_price?: number;
    extra_price?: number;
};

export type DetailGroup = {
    id: number;
    name: string;
    sequence?: number;
    base_price?: number;
    segmento?: number;
    ingredientes: DetailOption[];
};

export type ProductDetailsResponse = {
    product?: { name?: string; sizes?: DetailGroup[] } | null;
    infoProduct: {
        id: number;
        nombre: string;
        descripcion?: string | null;
        precio: number;
        itbis?: number | null;
        imagenUrl?: string | null;
        type?: string | null;
        productImages?: { imageUrl?: string | null }[] | null;
    };
};

export type DetailSelection = Record<string, number[]>;
export type ConfiguredSelection = {
    groupId: number;
    groupName: string;
    basePrice: number;
    options: DetailOption[];
};

const normalize = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const sizeFamily = (name: string): string | null => {
    const value = normalize(name);
    if (/\b(personal|per)\b/.test(value)) return "personal";
    if (/\b(mediana|mediano|med)\b/.test(value)) return "mediana";
    if (/\b(grande|gde|gd)\b/.test(value)) return "grande";
    if (/\b(pizzotta|pzt|pzta)\b/.test(value)) return "pizzotta";

    return null;
};

export const groupKind = (group: DetailGroup): "size" | "preparation" | "ingredient" | "extra" => {
    const name = normalize(group.name);
    if (group.segmento === 1 || /taman/.test(name)) return "size";
    if (group.segmento === 3 || /preparacion/.test(name)) return "preparation";
    if (/adicional|extra/.test(name)) return "extra";

    return "ingredient";
};

export const isHalf = (name: string) => /mitad/.test(normalize(name));
export const halfNumber = (name: string) => /\(2\)/.test(name) ? 2 : 1;
export const optionKey = (option: DetailOption) => option.combo_item_id || option.product_id;
export const groupOptions = (group: DetailGroup) => Array.isArray(group.ingredientes) ? group.ingredientes : [];
export const orderedGroups = (response: ProductDetailsResponse): DetailGroup[] =>
    [...(response.product?.sizes ?? [])].filter(group => groupOptions(group).length > 0)
        .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

export const selectedOptions = (group: DetailGroup, selections: DetailSelection) =>
    groupOptions(group).filter(option => (selections[group.id] ?? []).includes(optionKey(option)));

export const visibleGroups = (groups: DetailGroup[], selections: DetailSelection): DetailGroup[] => {
    const sizeGroups = groups.filter(group => groupKind(group) === "size");
    const selectedSizes = sizeGroups.flatMap(group => selectedOptions(group, selections));
    const families = selectedSizes.map(option => sizeFamily(option.product_name)).filter(Boolean);
    const prepGroups = groups.filter(group => groupKind(group) === "preparation");
    const preparation = prepGroups.flatMap(group => selectedOptions(group, selections));
    const half = preparation.some(option => isHalf(option.product_name));

    return groups.filter(group => {
        const kind = groupKind(group);
        if (kind === "size" || kind === "preparation") return true;
        const family = sizeFamily(group.name);
        if (sizeGroups.length > 0 && family && !families.includes(family)) return false;
        if (prepGroups.length > 0) return isHalf(group.name) === half;

        return true;
    });
};

export const initialSelections = (groups: DetailGroup[]): DetailSelection => Object.fromEntries(
    groups.filter(group => ["size", "preparation"].includes(groupKind(group)))
        .map(group => [group.id, [optionKey(groupOptions(group)[0])]])
);

export const configuration = (groups: DetailGroup[], selections: DetailSelection): ConfiguredSelection[] =>
    visibleGroups(groups, selections).flatMap(group => {
        const options = selectedOptions(group, selections);

        return options.length ? [{ groupId: group.id, groupName: group.name, basePrice: Number(group.base_price ?? 0), options }] : [];
    });

export const unitPrice = (basePrice: number, groups: DetailGroup[], selections: DetailSelection) =>
    Math.round((basePrice + configuration(groups, selections).reduce((total, group) =>
        total + group.basePrice + group.options.reduce((sum, option) => sum + Number(option.extra_price ?? 0), 0), 0)) * 100) / 100;

export const configurationId = (productId: string, groups: DetailGroup[], selections: DetailSelection) => {
    const key = configuration(groups, selections).map(group => [group.groupId, group.options.map(optionKey).sort((a, b) => a - b)])
        .sort((a, b) => Number(a[0]) - Number(b[0]));

    return key.length ? `${productId}:${JSON.stringify(key)}` : productId;
};


const SIZE_LABELS: Record<string, string> = {
    personal: "Personal", mediana: "Mediana", grande: "Grande", pizzotta: "Pizzotta",
};

export const optionDisplayName = (name: string, kind: ReturnType<typeof groupKind>): string => {
    const original = name.trim().replace(/\s+/g, " ");
    if (kind === "size") {
        const family = sizeFamily(original);

        return family ? SIZE_LABELS[family] : original;
    }
    if (kind === "preparation") return original;

    const cleaned = original
        .replace(/^(?:(?:m[a\u00e1]s|mitad)\s+)+/i, "")
        .replace(/(?:\s+(?:personal|per|mediana|mediano|med|grande|gde|gd|pizzotta|pzta|pzt|app))+$/i, "")
        .trim();

    return cleaned ? cleaned.charAt(0).toLocaleUpperCase("es") + cleaned.slice(1) : original;
};

export const groupDisplayName = (group: Pick<DetailGroup, "name" | "segmento">): string => {
    const fullGroup = { ...group, id: 0, ingredientes: [] };
    const kind = groupKind(fullGroup);
    if (kind === "size") return "Tama\u00f1os";
    if (kind === "preparation") return "Preparaci\u00f3n";
    if (!/ingrediente|adicional|extra/.test(normalize(group.name))) return group.name.replace(/\s+app$/i, "").trim();
    const label = kind === "extra" ? "Adicionales" : /incluido/.test(normalize(group.name)) ? "Ingredientes incluidos" : "Ingredientes";
    const family = sizeFamily(group.name);
    const parts = [label];
    if (family) parts.push(SIZE_LABELS[family]);
    if (isHalf(group.name)) parts.push(`Selecci\u00f3n ${halfNumber(group.name)}`);

    return parts.join(" \u00b7 ");
};
