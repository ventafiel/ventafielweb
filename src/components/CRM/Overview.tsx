import React from 'react';
import type { CardMultipleProgres } from '@/types/pages/widgetTypes';

const Overview = (props: CardMultipleProgres) => {
    const {
        title,
        FirtsAmount,
        FirtsTitle,
        SecondAmount,
        SecondTitle,
        ThirdAmount,
        ThirdTitle,
        TotalAmount,
        secondtotal
    } = props;

    return (
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-4xl">
            <h2 className="text-lg font-semibold mb-4">{title}</h2>

            <div className="flex justify-between mb-2 text-gray-500 font-medium">
                <span>{FirtsTitle}</span>
                <span>{SecondTitle}</span>
                <span>{ThirdTitle}</span>
            </div>

            <div className="flex items-center mb-7">
                <div className="flex-grow flex">
                    <div className="bg-gray-200 h-12 w-[45%] flex items-center justify-center rounded-l-lg text-gray-700 font-semibold">
                        {FirtsAmount}
                    </div>
                    <div className="bg-blue-500 h-12 w-[35%] flex items-center justify-center text-white font-semibold">
                        {SecondAmount}
                    </div>
                    <div className="bg-teal-500 h-12 w-[35%] flex items-center justify-center rounded-r-lg text-white font-semibold">
                        {ThirdAmount}
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center mt-4">
                <span className="text-lg font-semibold">
                    Total: {TotalAmount}
                </span>
            </div>
            <div className="flex justify-between items-center mt-4">
                <span className="text-lg font-semibold">
                    {secondtotal ? secondtotal : <div style={{ visibility: 'hidden' }}>Placeholder</div>}
                </span>
            </div>


        </div>
    );
};

export default Overview;
