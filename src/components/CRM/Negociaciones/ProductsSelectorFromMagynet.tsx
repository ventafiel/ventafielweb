import * as React from 'react';
import { useEffect,useState } from 'react';

import {GetProductsFromMagynet} from '@/libs/CRMApi/NegotiationsRequests.js'

import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';

interface Product {
  productCode: number;
  producName: string;
}

// Productos de Supervisión de ventas (Negociaciones y Presentaciones).
// Se usa como whitelist para mostrar solo estos en el selector de esas pantallas.
export const PRODUCTOS_SUPERVISION = [
  'VentaFiel',
  'CRM',
  'MagyTrack',
  'NCF Movil',
  'Fuel Manager',
  'NCF Movil Electronica',
  'APP'
];

interface Props {
  ProductSelected: (productCode: number) => void;

  // Si se define, solo se muestran los productos cuyo nombre esté en esta lista.
  allowedProducts?: string[];
}

const ProductsSelectorFromMagynet = ({ ProductSelected, allowedProducts }: Props) => {
  const [selectedProducto, setSelectedProducto] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [productsToselect, setProductsToSelect] = useState<Product[]>([]);

  // Lista final a mostrar: si hay whitelist, se filtra por nombre; si no, se muestran todos.
  const productsToShow = allowedProducts
    ? productsToselect.filter(product => allowedProducts.includes(product.producName))
    : productsToselect;

  useEffect(() => {
    GetProductsForSelect();
  }, []);

  const GetProductsForSelect = async () => {
    try {
      setLoading(true);
      const products: Product[] = await GetProductsFromMagynet();

      setProductsToSelect(products);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products for select:', error);
      setLoading(false);
      throw error;
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    ProductSelected(Number(event.target.value));
    setSelectedProducto(event.target.value);
  };

    return (
        <CustomTextField
              select
              value={selectedProducto}
              onChange={handleChange}

              className='is-[200px]'
              placeholder='Productos'

             SelectProps={{
              displayEmpty: true,
              renderValue: (selected) => {
                if (selected === '') {
                  return <span style={{ color: '#999' }}>Productos</span>;
                }

                const product = productsToselect.find(
                  p => p.productCode === selected
                );

                return product?.producName ?? '';
              }
            }}
              disabled={loading}

            ><MenuItem key={0} value={0}>
                    Todos los productos
                  </MenuItem>
              {
                productsToShow.map(product => (
                  <MenuItem key={product.productCode} value={product.productCode}>
                    {product.producName}
                  </MenuItem>
                ))
              }
            </CustomTextField>
    )
}

export default ProductsSelectorFromMagynet;
