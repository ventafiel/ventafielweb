import React from "react";

// const CATEGORY_COLORS: Record<string, string> = {
//     Todos: "#ED2127",
//     Entradas: "#0F7D40",
//     Pizzas: "#ED2127",
//     Pastas: "#0F7D40",
//     Bebidas: "#ED2127",
//     Postres: "#0F7D40",
//     Extras: "#ED2127",
// };

const CATEGORY_ICONS: Record<string, string> = {
    Todos: "/images/palapizzaicons/Flatbread.png",
    Entradas: "/images/palapizzaicons/Entradas.png",
    Pizzas: "/images/palapizzaicons/pizza.png",
    Pastas: "/images/palapizzaicons/Pasta 1.png",
    Bebidas: "/images/palapizzaicons/Bebidas.png",
    Postres: "/images/palapizzaicons/Postres.png",
    Extras: "/images/palapizzaicons/Burger.png",
};

function CategoryImage({ category, active }: { category: string; active: boolean }) {
    return (
        <img
            src={CATEGORY_ICONS[category] ?? CATEGORY_ICONS.Todos}
            alt=""
            width={28}
            height={28}
            style={{
                objectFit: "contain",
                filter: active ? "brightness(0) invert(1)" : "none",
            }}
        />
    );
}

// function CategoryIcon({ category, active }: { category: string; active: boolean }) {
//     const color = active ? "#ffffff" : CATEGORY_COLORS[category] ?? "#0F7D40";

//     switch (category) {
//         case "Todos":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <rect x="4.33301" y="4.33398" width="17.3333" height="17.3333" rx="1.88435" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M4.33301 13.0007H21.6663" stroke={color} strokeWidth="1.41" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M12.9997 4.33398V21.6673" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         case "Entradas":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <circle cx="13.0003" cy="15.1673" r="7.58333" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M13 11.9167V5.41667C13 4.22005 13.97 3.25 15.1667 3.25H17.3333V4.33333C17.3333 5.52995 16.3633 6.5 15.1667 6.5H13" stroke={color} strokeWidth="1.41" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M10.833 11.3742C12.2771 12.0968 13.7223 12.0968 15.1663 11.3742" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         case "Pizzas":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path fillRule="evenodd" clipRule="evenodd" d="M13.0003 23.2917C9.70699 23.2917 6.55233 22.5182 3.79199 21.1434L13.0003 3.25L22.2087 21.1434C19.3463 22.561 16.1945 23.2963 13.0003 23.2917Z" stroke={color} strokeWidth="1.41" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M5.82812 17.1875C8.11394 18.3546 10.6445 18.9613 13.211 18.9577C15.6497 18.9609 18.0576 18.4132 20.2549 17.3554" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M14.0837 11.9279V11.9171" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M11.9167 15.1662V15.1554" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         case "Pastas":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path d="M3.25 20.5827H22.75" stroke={color} strokeWidth="2.42274" strokeLinecap="round" strokeLinejoin="round" />
//                     <path fillRule="evenodd" clipRule="evenodd" d="M3.25 11.916H22.75C22.75 16.7025 18.8698 20.5827 14.0833 20.5827H11.9167C7.1302 20.5827 3.25 16.7025 3.25 11.916V11.916Z" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M9.74967 8.66602V5.41602" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M12.9997 5.41602V8.66602" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M16.2497 5.41602V8.66602" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         case "Bebidas":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path fillRule="evenodd" clipRule="evenodd" d="M5.41699 11.916H20.5837V8.66602H5.41699V11.916Z" stroke={color} strokeWidth="1.41" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M18.9587 11.916L17.3337 22.7493H8.66699L7.04199 11.916" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M6.5 8.66602V7.58268C6.5 6.38607 7.47005 5.41602 8.66667 5.41602H17.3333C18.53 5.41602 19.5 6.38607 19.5 7.58268V8.66602" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                     <path d="M16.2497 5.41667V3.25" stroke={color} strokeWidth="1.41327" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         case "Postres":
//             return (
//                 <svg width="20" height="23" viewBox="0 0 20 23" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path d="M0.705078 11.4803L0.0272037 11.2866L0.0000781417 11.3815V11.4803H0.705078ZM18.4608 8.77583L19.1656 8.75821L19.1585 8.47654L18.9593 8.27731L18.4608 8.77583ZM18.7053 18.5542L19.115 19.1279L19.4194 18.9105L19.41 18.5366L18.7053 18.5542ZM16.994 19.7765L17.1133 20.4714L17.2724 20.4441L17.4038 20.3502L16.994 19.7765ZM2.66076 22.2365L2.34547 22.8671L2.55221 22.9704L2.78001 22.9314L2.66076 22.2365ZM0.705078 21.2587H0.0000781417V21.6944L0.389792 21.8892L0.705078 21.2587ZM18.5647 12.9316L19.2695 12.914V12.914L18.5647 12.9316ZM5.99333 2.90879L5.52354 2.38313C5.37388 2.51688 5.28833 2.70807 5.28833 2.90879H5.99333ZM9.41576 0.708645L9.5083 1.40755L9.41576 0.708645ZM14.0605 2.17543L14.3121 1.51686L14.1453 1.45311L13.9682 1.4765L14.0605 2.17543ZM15.2828 3.39773H15.9878V3.29821L15.9603 3.20259L15.2828 3.39773ZM15.0383 2.54903L15.7158 2.35389L15.6185 2.01597L15.29 1.89046L15.0383 2.54903ZM13.0827 2.30457L12.9904 1.60564L12.7902 1.63207L12.6344 1.76045L13.0827 2.30457ZM3.05848 14.772L3.23169 14.0886L3.05513 14.0439L2.87899 14.0903L3.05848 14.772ZM5.50308 15.3916L5.32987 16.075L5.51267 16.1214L5.69419 16.0702L5.50308 15.3916ZM14.3036 14.0387L14.4746 14.7226L14.4809 14.721L14.3036 14.0387ZM7.70322 14.772L7.87643 14.0886L7.69363 14.0423L7.51212 14.0934L7.70322 14.772ZM10.1478 15.3916L9.97461 16.075L10.1944 16.1307L10.4055 16.0478L10.1478 15.3916ZM12.348 14.5276L12.177 13.8436L12.1327 13.8547L12.0903 13.8714L12.348 14.5276ZM9.8274 21.0065L9.94666 21.7014L9.8274 21.0065ZM0.705078 11.4803L1.38295 11.674C1.53653 11.1364 2.0038 9.74102 2.81528 8.49626C3.64253 7.22729 4.69878 6.30285 5.99333 6.30285V5.59785V4.89285C3.96323 4.89285 2.53833 6.33921 1.6341 7.72624C0.714098 9.13749 0.199578 10.6833 0.0272037 11.2866L0.705078 11.4803ZM5.99333 5.59785L5.61969 6.19568C6.07409 6.47969 6.34911 6.7009 6.54383 6.87212C6.64886 6.96447 6.72256 7.03478 6.81607 7.12004C6.90144 7.19788 7.00158 7.28641 7.11691 7.36714C7.63604 7.73054 8.24254 7.76961 9.41576 7.76961V7.06461V6.35961C8.14439 6.35961 8.01751 6.27644 7.9255 6.21203C7.88804 6.18581 7.84303 6.14829 7.76607 6.07812C7.69724 6.01537 7.59143 5.91571 7.47491 5.81325C7.22655 5.59486 6.89042 5.32715 6.36698 5.00001L5.99333 5.59785ZM9.41576 7.06461V7.76961C11.6192 7.76961 12.7426 6.64716 13.0181 5.82079L12.3493 5.59785L11.6805 5.3749C11.63 5.52637 11.1237 6.35961 9.41576 6.35961V7.06461ZM12.3493 5.59785V6.30285H15.2828V5.59785V4.89285H12.3493V5.59785ZM15.2828 5.59785L14.7843 6.09636L17.9623 9.27434L18.4608 8.77583L18.9593 8.27731L15.7813 5.09933L15.2828 5.59785ZM18.7053 18.5542L18.2955 17.9805L16.5843 19.2028L16.994 19.7765L17.4038 20.3502L19.115 19.1279L18.7053 18.5542ZM2.66076 22.2365L2.97604 21.6059L1.02036 20.6281L0.705078 21.2587L0.389792 21.8892L2.34547 22.8671L2.66076 22.2365ZM0.705078 11.9692H1.41008V11.4803H0.705078H0.0000781417V11.9692H0.705078ZM0.705078 21.2587H1.41008V15.3916H0.705078H0.0000781417V21.2587H0.705078ZM0.705078 15.3916H1.41008V11.9692H0.705078H0.0000781417V15.3916H0.705078ZM18.5647 12.9316L17.8599 12.9493L18.0005 18.5718L18.7053 18.5542L19.41 18.5366L19.2695 12.914L18.5647 12.9316ZM18.4608 8.77583L17.756 8.79344L17.7744 9.52682L18.4791 9.50921L19.1839 9.49159L19.1656 8.75821L18.4608 8.77583ZM18.4791 9.50921L17.7744 9.52683L17.8599 12.9493L18.5647 12.9316L19.2695 12.914L19.1839 9.49159L18.4791 9.50921ZM18.4791 9.50921L18.3825 8.81086L0.608425 11.2708L0.705078 11.9692L0.801731 12.6675L18.5758 10.2075L18.4791 9.50921ZM5.99333 5.59785H6.69833V2.90879H5.99333H5.28833V5.59785H5.99333ZM5.99333 2.90879L6.46313 3.43444C7.06964 2.89239 7.653 2.39989 8.19436 2.02943C8.74976 1.64937 9.18757 1.45001 9.5083 1.40755L9.41576 0.708645L9.32323 0.00974452C8.66612 0.0967494 8.00386 0.451259 7.39808 0.865797C6.77827 1.28994 6.13933 1.83277 5.52354 2.38313L5.99333 2.90879ZM9.41576 0.708645L9.5083 1.40755C9.43467 1.41729 9.48219 1.39213 9.71201 1.50212C9.90469 1.59434 10.1451 1.74249 10.405 1.93569C10.9301 2.3261 11.4542 2.83998 11.7638 3.30156L12.3493 2.90879L12.9347 2.51601C12.511 1.88445 11.8591 1.25976 11.2462 0.804133C10.9371 0.574307 10.618 0.372576 10.3207 0.230287C10.0606 0.105779 9.68767 -0.0385095 9.32323 0.00974452L9.41576 0.708645ZM12.3493 2.90879H11.6443V5.59785H12.3493H13.0543V2.90879H12.3493ZM15.2828 3.39773H14.5778V5.59785H15.2828H15.9878V3.39773H15.2828ZM14.0605 2.17543L13.8089 2.83399L14.7867 3.2076L15.0383 2.54903L15.29 1.89046L14.3121 1.51686L14.0605 2.17543ZM15.0383 2.54903L14.3609 2.74417L14.6054 3.59286L15.2828 3.39773L15.9603 3.20259L15.7158 2.35389L15.0383 2.54903ZM12.3493 2.90879L12.7976 3.4529L13.531 2.84869L13.0827 2.30457L12.6344 1.76045L11.901 2.36467L12.3493 2.90879ZM13.0827 2.30457L13.175 3.0035L14.1528 2.87436L14.0605 2.17543L13.9682 1.4765L12.9904 1.60564L13.0827 2.30457ZM0.705078 15.3916L0.884572 16.0734L3.23798 15.4538L3.05848 14.772L2.87899 14.0903L0.525584 14.7099L0.705078 15.3916ZM3.05848 14.772L2.88527 15.4554L5.32987 16.075L5.50308 15.3916L5.67629 14.7082L3.23169 14.0886L3.05848 14.772ZM14.3036 14.0387L14.4809 14.721L18.742 13.614L18.5647 12.9316L18.3874 12.2493L14.1264 13.3563L14.3036 14.0387ZM5.50308 15.3916L5.69419 16.0702L7.89433 15.4506L7.70322 14.772L7.51212 14.0934L5.31198 14.713L5.50308 15.3916ZM7.70322 14.772L7.53001 15.4554L9.97461 16.075L10.1478 15.3916L10.321 14.7082L7.87643 14.0886L7.70322 14.772ZM10.1478 15.3916L10.4055 16.0478L12.6057 15.1838L12.348 14.5276L12.0903 13.8714L9.89011 14.7354L10.1478 15.3916ZM12.348 14.5276L12.519 15.2115L14.4746 14.7226L14.3036 14.0387L14.1327 13.3547L12.177 13.8436L12.348 14.5276ZM16.994 19.7765L16.8748 19.0817L9.70815 20.3117L9.8274 21.0065L9.94666 21.7014L17.1133 20.4714L16.994 19.7765ZM9.8274 21.0065L9.70815 20.3117L2.5415 21.5417L2.66076 22.2365L2.78001 22.9314L9.94666 21.7014L9.8274 21.0065Z" fill={color} />
//                 </svg>
//             );
//         case "Extras":
//             return (
//                 <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <path fillRule="evenodd" clipRule="evenodd" d="M13.0006 19.2283L6.31422 22.7437L7.59147 15.298L2.1748 10.0254L9.64981 8.94205L12.993 2.16797L16.3361 8.94205L23.8111 10.0254L18.3945 15.298L19.6717 22.7437L13.0006 19.2283Z" stroke={color} strokeWidth="1.625" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             );
//         default:
//             return null;
//     }
// }

type Props = {
    activeCategory: number;
    setActiveCategory: (c: number) => void;
    categories: Array<{
        id: number;
        label: string;
    }>;
};

export default function DraweCategories({ activeCategory, setActiveCategory, categories }: Props) {

    return (
        <div className="flex w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => {
                const isActive = category.id === activeCategory;
                
                return (
                    <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        aria-pressed={isActive}
                        className="h-[64px] w-[62px] shrink-0 transition-colors"
                        style={{
                            display: "flex",
                            height: "64px",
                            padding: "6px 9px",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: "6.958px",
                            alignSelf: "stretch",
                            borderRadius: "10px",
                            background: isActive ? "#287d00" : "#f5f5f5",
                            border: "1px solid transparent",
                            cursor: "pointer",
                        }}
                    >
                        <div className="flex justify-center">
                            <CategoryImage category={category.label} active={isActive} />
                        </div>
                        <div
                            style={{
                                color: isActive ? "#FFF" : "#000",
                                fontFamily: "Mulish, sans-serif",
                                fontSize: "11px",
                                fontStyle: "normal",
                                fontWeight: 500,
                                lineHeight: "100%",
                            }}
                        >
                            {category.label}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
