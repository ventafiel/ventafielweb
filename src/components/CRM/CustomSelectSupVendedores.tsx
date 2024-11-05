import React, { useEffect, useState } from 'react';
import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';
import { GetAllSupervisor } from '@/libs/CRMApi/ProspectosRequestApi';
import type { SupervisorInfo } from '@/types/apps/CRM/VendedoresTableTypes';
import CustomAvatar from '@/@core/components/mui/Avatar';

type Props = {
  getIdVendedor: (Sellerid: string) => void;
  setVendedores: (Sellerids: Number[]) => void;
  supdefaultId?: string;
};

function CustomSelectSupVendedores({ getIdVendedor, setVendedores, supdefaultId }: Props) {
  const [firstData, setFirstData] = useState<SupervisorInfo[]>([]);
  const [seller, setSeller] = useState<string | null>(null);
  const userInfo = JSON.parse(localStorage.getItem('Values')!);

  useEffect(() => {
    const valor = JSON.parse(localStorage.getItem('Values')!);
    const defaultSellerId = String(valor.sellerId).padStart(2, '0');

    setSeller(supdefaultId ? supdefaultId.padStart(2, '0') : defaultSellerId);

  }, [supdefaultId]);

  useEffect(() => {
    GetAllSupervisor().then(response => {
      if (Array.isArray(response)) {
        setFirstData(response);
      }
    });
  }, []);

  useEffect(() => {
    if (seller) {
      console.log(seller);
      getIdVendedor(seller);
      updateVendedores(seller);
    }
  }, [seller]);

  const updateVendedores = (supervisorId: string) => {
    const selectedSupervisor = firstData.find(option => formatSellerId(option.supervisorData.sellerId) === supervisorId);

    if (selectedSupervisor) {

      const supervisorAndVendedores = [selectedSupervisor.supervisorData.sellerId, ...selectedSupervisor.sellerIdSupervisados];

      setVendedores(supervisorAndVendedores);
    }
    else if (supervisorId === "0") {
      const allSupervisors = firstData.flatMap(sup => [sup.supervisorData.sellerId, ...sup.sellerIdSupervisados]);

      setVendedores(allSupervisors);
    } else {
      setVendedores([0]);
    }
  };

  const formatSellerId = (id: number) => {
    return id < 10 ? `0${id}` : String(id);
  };

  if (userInfo.sellerId !== "4") {

    return null;

  }

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params;

    
return <CustomAvatar src={avatar} size={22} />;
  };

  return (
    <>
      <CustomTextField select value={seller || ''} onChange={e => setSeller(e.target.value)} className="is-[210px]">
        {userInfo.correo === "abalaguer@tennosbusiness.com" && (
          <MenuItem key={'0'} value="0">
            Todos los Supervisores
          </MenuItem>
        )}
        {firstData.map((option, index) => (
          <MenuItem key={`${option.supervisorData.sellerId}-${index}`} value={formatSellerId(option.supervisorData.sellerId)}>
            <div className="flex items-center">
              <div className="mr-2">{getFilterAvatar({ avatar: option.supervisorData.foto })}</div>
              <span>{option.supervisorData.nombre}</span>
            </div>
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  );
}

export default CustomSelectSupVendedores;
