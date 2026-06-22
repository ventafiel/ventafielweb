import * as React from 'react';
import { useEffect,useState } from 'react';

import {GetProductsFromMagynet} from '@/libs/CRMApi/NegotiationsRequests.js'

import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';

interface Product {
  productCode: number;
  producName: string;
}

interface Props {
  ProductSelected: (productCode: number) => void;
}

const ProductsSelectorFromMagynet = ({ ProductSelected }: Props) => {
  const [selectedProducto, setSelectedProducto] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [productsToselect, setProductsToSelect] = useState<Product[]>([]);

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
                productsToselect.map(product => (
                  <MenuItem key={product.productCode} value={product.productCode}>
                    {product.producName}
                  </MenuItem>
                ))
              }
            </CustomTextField>
    )
}

export default ProductsSelectorFromMagynet;
