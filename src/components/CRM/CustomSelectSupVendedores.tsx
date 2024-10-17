import React, { useEffect, useState } from 'react';
import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';
import { GetAllSupervisor } from '@/libs/CRMApi/ProspectosRequestApi';
import type { SupervisorInfo } from '@/types/apps/CRM/VendedoresTableTypes';

type Props = {
  getIdVendedor: (Sellerid: string) => void;
  setVendedores: (Sellerids: Number[]) => void;
};

function CustomSelectSupVendedores({ getIdVendedor, setVendedores }: Props) {
  const valor = JSON.parse(localStorage.getItem('Values')!);
  const defaultSellerId = String(valor.sellerId).length === 1 ? `0${valor.sellerId}` : String(valor.sellerId);

  const [firstData, setfirstData] = useState<SupervisorInfo[]>([]);
  const [seller, setSeller] = useState(defaultSellerId);

  useEffect(() => {
    GetAllSupervisor().then(response => {
      if (Array.isArray(response)) {
        setfirstData(response);
      }
    });
  }, [valor.sellerId]);

  useEffect(() => {
    getIdVendedor(seller);
    updateVendedores(seller);
  }, [seller]);

  const updateVendedores = (supervisorId: string) => {
    const selectedSupervisor = firstData.find(option => formatSellerId(option.supervisorData.sellerId) === supervisorId);

    if (selectedSupervisor) {
      const supervisorAndVendedores = [selectedSupervisor.supervisorData.sellerId, ...selectedSupervisor.sellerIdSupervisados];

      setVendedores(supervisorAndVendedores);

    } else {
      setVendedores([0]);
    }
  };

  const formatSellerId = (id: number) => {
    return id < 10 ? `0${id}` : String(id);
  };

  if (valor.sellerId !== "4") {
    return null;
  }

  return (
    <>
      <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[210px]'>
        {/* <MenuItem key={'0'} value={0}>
          Todos los Supervisores
        </MenuItem> */}
        {firstData.map((option, index) => (
          <MenuItem key={`${option.supervisorData.sellerId}-${index}`} value={formatSellerId(option.supervisorData.sellerId)}>
            {option.supervisorData.nombre}
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  );
}

export default CustomSelectSupVendedores;
