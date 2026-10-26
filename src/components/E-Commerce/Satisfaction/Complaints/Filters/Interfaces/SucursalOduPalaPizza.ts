export interface SucursalesPalapizza {
  id:                  number;
  name:                string;
  company_id:          Array<CompanyIDEnum | number>;
  call_center_city_id: number[];
  delivery_cost:       number;
  delivery_product_id: Array<DeliveryProductIDEnum | number> | boolean;
  self_ordering_mode:  SelfOrderingMode;
}

export enum CompanyIDEnum {
  BamabelEirl = "BAMABEL EIRL",
  PalaPizzaSRL = "Pala Pizza SRL",
}

export enum DeliveryProductIDEnum {
  CostoDeEnvio = "Costo de envio",
}

export enum SelfOrderingMode {
  Nothing = "nothing",
}
