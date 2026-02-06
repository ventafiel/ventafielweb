import type { ClientInformation } from '@/types/apps/CRM/AppCRMTypes';

// Types for validation errors
export type ValidationErrors = {
  ClientType: string;
  BusinessName: string;
  BusinessRNC: string;
  BusinessAdress: string;
  BusinessCountry: string;
  BusinessCity: string;
  BusinessState: string;
  BusinessPhone: string;
  BusinessEmail: string;
  ContactName: string;
  ContactPhone: string;
  ContactEmail: string;
  SocialNetOrSiteLink: string;
  AppName: string;
  AppCategory: string;
  AppWebLink: string;
  AppShortDescription: string;
  AppDescription: string;
  AppPrivacyPolices: string;
  AppInstagram: string;
  ProductType: string;
  ReservationType: string;
  TipoEmpresaMarketplace: string;
}

// Type for validation result
export type ValidationResult = {
  isValid: boolean;
  errors: ValidationErrors;
  firstErrorTab: string | null;
}

/**
 * Validates the complete form for client creation
 * @param clientInformationForm - The client information form data
 * @returns ValidationResult object with validation status, errors and first error tab
 */
export const validateForm = (clientInformationForm: ClientInformation): ValidationResult => {
  let isValid = true;
  let firstErrorTab: string | null = null;

  const newErrors: ValidationErrors = {
    ClientType: '',
    BusinessName: '',
    BusinessRNC: '',
    BusinessAdress: '',
    BusinessCountry: '',
    BusinessCity: '',
    BusinessState: '',
    BusinessPhone: '',
    BusinessEmail: '',
    ContactName: '',
    ContactPhone: '',
    ContactEmail: '',
    SocialNetOrSiteLink: '',
    AppName: '',
    AppCategory: '',
    AppWebLink: '',
    AppShortDescription: '',
    AppDescription: '',
    AppPrivacyPolices: '',
    AppInstagram: '',
    ProductType: '',
    ReservationType: '',
    TipoEmpresaMarketplace: ''
  }

  if (!clientInformationForm.ClientType) {
    newErrors.ClientType = 'El Tipo de Cliente es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessName) {
    newErrors.BusinessName = 'El Nombre de la Empresa es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessRNC) {
    newErrors.BusinessRNC = 'El RNC de la Empresa es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessAdress && clientInformationForm.appCreation == false) {
    newErrors.BusinessAdress = 'La Dirección de la Empresa es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessCountry) {
    newErrors.BusinessCountry = 'El País es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessCity) {
    newErrors.BusinessCity = 'La Ciudad es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessState  && clientInformationForm.appCreation == false) {
    newErrors.BusinessState = 'El Estado o Sector es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessPhone) {
    newErrors.BusinessPhone = 'El Telefono es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.BusinessEmail) {
    newErrors.BusinessEmail = 'El Correo es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Cliente";
  }

  if (!clientInformationForm.ContactName) {
    newErrors.ContactName = 'El Nombre del Contacto es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Contact";
  }

  if (!clientInformationForm.ContactPhone) {
    newErrors.ContactPhone = 'El Telefono del Contacto es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Contact";
  }

  if (!clientInformationForm.ContactEmail) {
    newErrors.ContactEmail = 'El Correo del Contacto es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Contact";
  }

  if(clientInformationForm.appCreation){

  if (!clientInformationForm.AppName) {
    newErrors.AppName = 'El Nombre de la Aplicación es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppCategory) {
    newErrors.AppCategory = 'La Categoría de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppShortDescription) {
    newErrors.AppShortDescription = 'La Descripción Corta de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppDescription) {
    newErrors.AppDescription = 'La Descripción de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppPrivacyPolices) {
    newErrors.AppPrivacyPolices = 'Las Políticas de Privacidad son Requeridas'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppInstagram) {
    newErrors.AppInstagram = 'El link de instagram es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.ProductType || clientInformationForm.ProductType.length === 0) {
    newErrors.ProductType = 'El Tipo de Producto es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Product";
  }
}

  return {
    isValid,
    errors: newErrors,
    firstErrorTab
  };
}

/**
 * Validates only the app-specific fields for app editing
 * @param clientInformationForm - The client information form data
 * @returns ValidationResult object with validation status, errors and first error tab
 */
export const validateFormApp = (clientInformationForm: ClientInformation): ValidationResult => {
  let isValid = true;
  let firstErrorTab: string | null = null;

  const newErrors: ValidationErrors = {
    ClientType: '',
    BusinessName: '',
    BusinessRNC: '',
    BusinessAdress: '',
    BusinessCountry: '',
    BusinessCity: '',
    BusinessState: '',
    BusinessPhone: '',
    BusinessEmail: '',
    ContactName: '',
    ContactPhone: '',
    ContactEmail: '',
    SocialNetOrSiteLink: '',
    AppName: '',
    AppCategory: '',
    AppWebLink: '',
    AppShortDescription: '',
    AppDescription: '',
    AppPrivacyPolices: '',
    AppInstagram: '',
    ProductType: '',
    ReservationType: '',
    TipoEmpresaMarketplace: ''
  }

  if (!clientInformationForm.AppCategory) {
    newErrors.AppCategory = 'La Categoría de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppShortDescription) {
    newErrors.AppShortDescription = 'La Descripción Corta de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppDescription) {
    newErrors.AppDescription = 'La Descripción de la Aplicación es Requerida'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppPrivacyPolices) {
    newErrors.AppPrivacyPolices = 'Las Políticas de Privacidad son Requeridas'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.AppInstagram) {
    newErrors.AppInstagram = 'El link de instagram es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "App";
  }

  if (!clientInformationForm.ProductType || clientInformationForm.ProductType.length === 0) {
    newErrors.ProductType = 'El Tipo de Producto es Requerido'
    isValid = false
    firstErrorTab = firstErrorTab || "Product";
  }

  return {
    isValid,
    errors: newErrors,
    firstErrorTab
  };
}
