import { groupDisplayName, groupKind, optionDisplayName } from "@/libs/ShoppingApi/ProductDetails";
import type { ConfiguredSelection } from "@/libs/ShoppingApi/ProductDetails";

export default function ProductConfigurationSummary({ configuration }: { configuration?: ConfiguredSelection[] }) {
    if (!configuration?.length) return null;

    return (
        <ul className="mt-1 space-y-1 text-[10px] leading-relaxed text-black/60">
            {configuration.map(group => {
                const metadata = { id: group.groupId, name: group.groupName, ingredientes: group.options };

                return (
                    <li key={group.groupId}><span className="font-medium">{groupDisplayName(metadata)}: </span>{group.options.map(option => optionDisplayName(option.product_name, groupKind(metadata))).join(", ")}</li>
                );
            })}
        </ul>
    );
}
