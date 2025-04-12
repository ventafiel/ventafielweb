import React from 'react';
import type { CardMultipleProgres } from '@/types/pages/widgetTypes';
import CustomAvatar from '@/@core/components/mui/Avatar';
import { AvatarGroup, Chip, Grid } from '@mui/material';

const OverviewSupSeller = (props: CardMultipleProgres) => {
    const {
        title,
        FirtsAmount,
        FirtsTitle,
        SecondAmount,
        SecondTitle,
        ThirdAmount,
        ThirdTitle,
        TotalAmount,
        secondtotal,
        ThirdtotalAmount,
        datasseller
    } = props;



    return (
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-4xl">
            <div className="flex justify-between items-center mt-4">

                <h2 className="text-lg font-semibold mb-4">{title}
                    {TotalAmount}
                </h2>
                <AvatarGroup max={6} className='flex items-center pull-up'>
                    {datasseller.length > 0 && datasseller[0]?.avatarGroup.map((avatar: any, index: any) => (
                        <CustomAvatar key={index} src={avatar} size={26} />
                    ))}
                </AvatarGroup>
            </div>
            <div style={{ marginTop: 30 }}>



                <div className="flex items-center mb-2">
                    <div className="flex-grow flex">
                        <div style={{ backgroundColor: '#FFBC05' }} className="h-12 w-[45%] flex items-center justify-center rounded-l-lg text-white font-semibold">
                            {FirtsAmount}
                        </div>

                        <div style={{ backgroundColor: '#04A56A' }} className=" h-12 w-[35%] flex items-center justify-center text-white font-semibold">
                            {SecondAmount}
                        </div>
                        <div style={{ backgroundColor: '#435DFF' }} className="h-12 w-[35%] flex items-center justify-center rounded-r-lg text-white font-semibold">
                            {ThirdAmount}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between mb-4 text-gray-500 font-medium">
                    <span style={{ marginLeft: 50 }}>{FirtsTitle}</span>
                    <span>{SecondTitle}</span>
                    <span style={{ marginRight: 20 }}>{ThirdTitle}</span>
                </div>


            </div>
            <div className="flex justify-between items-center mt-4">

                <span className="text-lg font-semibold">
                    <Chip sx={{
                        height: 'auto',
                        '& .MuiChip-label': {
                            display: 'block',
                            whiteSpace: 'normal',
                        },
                    }} label={secondtotal ? secondtotal : <div style={{ visibility: 'hidden' }}>Placeholder</div>} color='primary' variant='tonal' />
                </span>
                <Grid>

                    <Grid item xs={12} sm={6} md={10} lg={15}>

                        <span className="text-lg font-semibold">
                            <Chip sx={{
                                height: 'auto',
                                '& .MuiChip-label': {
                                    display: 'block',
                                    whiteSpace: 'normal',
                                },
                            }} label={ThirdtotalAmount ? ThirdtotalAmount : <div style={{ visibility: 'hidden' }}>Placeholder</div>} color='primary' variant='tonal' />                </span>
                    </Grid>
                </Grid>
            </div>
        </div>
    );
};

export default OverviewSupSeller;
