
'use client';

// React Imports
import React from 'react';
import { useState, useEffect } from 'react';

// import { useParams } from 'next/navigation';

import type { TextFieldProps, } from '@mui/material/TextField'
import CustomTextField from '@core/components/mui/TextField';

// import { TraduccionPages } from '@/utils/TraduccionPages';


const DebouncedInput = ({
    value: initialValue,
    onChange,
    debounce = 500,
    ...props
}: {
    value: string | number;
    onChange: (value: string | number) => void;
    debounce?: number;
} & Omit<TextFieldProps, 'onChange'>) => {
    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        setValue(initialValue);
    }, [initialValue]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            onChange(value);
        }, debounce);

        return () => clearTimeout(timeout);
    }, [value, debounce, onChange]);

    return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />;
};

type Props = {
    onChange: (value: string | number) => void;
};

const GlobalSearcher = ({ onChange } : Props) => {
  // const params = useParams();

  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    onChange(globalFilter);
  }, [globalFilter]);

  return (
    <div>
       <DebouncedInput

            // label={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Búsqueda'
            
            //placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
            className='is-[250px]'

        />
    </div>
  );
};

export default GlobalSearcher;
