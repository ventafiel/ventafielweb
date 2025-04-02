
export interface InfoEmpresa {
    nombre: string;
    empresaid: number;
    rnc: string;
    direccion1: string;
    telofono: string; 
    telefono?: string;
    status: string;
    pais: string;
    ciudad: string;
    estado: string;
    direccion3: string;
    colorWeb: string;
    ImagUrl: string | null;
    email: string;
  
    contactAddress?: string;
    contactEmail?: string; 
    contactPhone?: string;
    instagramPage?: string;
    facebookPage?: string;
    xPage?: string;
    webPage?: string;
  }
  
  export interface CountryData {
    countryId: number;
    country: string;
    countryCode: string;
  }
  
  export interface EmpresaData {
    infoEmpresa: InfoEmpresa[];
    countryes: CountryData[];
  }
  
  export interface EmpresaDataWrapper {
    data?: EmpresaData;
  }
  
  export interface CityData {
    cityId: number;
    city: string;
  }
  
  export interface StateData {
    regionId: number;
    region: string;
  }
  
  export interface FileProp {
    name: string;
    type: string;
    size: number;
  }
