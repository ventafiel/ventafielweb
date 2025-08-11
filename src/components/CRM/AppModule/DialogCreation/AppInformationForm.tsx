import React, { useEffect } from 'react';
import { Grid, MenuItem } from '@mui/material';
import CustomTextField from '@/@core/components/mui/TextField';
import { TraduccionPages } from '@/utils/TraduccionPages';
import { useParams } from 'next/navigation';
import { GetAppInformation } from '@/libs/CRMApi/AppsRequests';

// Types
type AppCategory = {
    id: number;
    category: string;
};

type ClientInformation = {
    ClientType: number | undefined;
    ClientCode: string | undefined;
    BusinessName: string | undefined;
    BusinessRNC: string | undefined;
    BusinessAdress: string | undefined;
    BusinessCountry: string | undefined;
    BusinessCity: string | undefined;
    BusinessState: string | undefined;
    BusinessPhone: string | undefined;
    BusinessEmail: string | undefined;
    ContactName: string | undefined;
    ContactPhone: string | undefined;
    ContactEmail: string | undefined;
    SocialNetOrSiteLink: string | undefined;
    AppName: string | undefined;
    AppCategory: string | undefined;
    AppWebLink: string | undefined;
    AppShortDescription: string | undefined;
    AppDescription: string | undefined;
    AppPrivacyPolices: string | undefined;
    AppInstagram: string | undefined;
    ProductType: string[] | undefined;
    ReservationType: string | undefined;
};

type ValidationErrors = {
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
};

/**
 * AppInformationForm Component
 * 
 * Componente reutilizable para mostrar y editar información de aplicaciones en el CRM.
 * Incluye carga automática de datos desde la API GetAppInformation cuando se especifica.
 * 
 * @example
 * // Uso básico con datos manuales
 * <AppInformationForm
 *   clientInformationForm={formData}
 *   setclientInformationForm={setFormData}
 *   validationErros={validationErrors}
 *   Category={categories}
 *   OnInstagramChange={handleInstagramChange}
 * />
 * 
 * @example
 * // Uso con carga automática desde API
 * <AppInformationForm
 *   clientInformationForm={formData}
 *   setclientInformationForm={setFormData}
 *   validationErros={validationErrors}
 *   Category={categories}
 *   OnInstagramChange={handleInstagramChange}
 *   empresaid={123}
 *   loadDataFromAPI={true}
 *   disabled={true} // Para modo solo lectura
 * />
 */
interface AppInformationFormProps {
    clientInformationForm: ClientInformation;
    setclientInformationForm: (update: (prev: ClientInformation) => ClientInformation) => void;
    validationErros: ValidationErrors;
    Category: AppCategory[];
    OnInstagramChange: (value: string) => void;
    disabled?: boolean;
    empresaid?: number | string; // ID de la empresa para cargar los datos
    loadDataFromAPI?: boolean; // Flag para indicar si cargar datos desde API
}

const AppInformationForm: React.FC<AppInformationFormProps> = ({
    clientInformationForm,
    setclientInformationForm,
    validationErros,
    Category,
    OnInstagramChange,
    disabled = false,
    empresaid,
    loadDataFromAPI = false
}) => {
    const params = useParams();

 
    useEffect(() => {
        const loadAppInformation = async () => {
            if (loadDataFromAPI && empresaid) {
                // Loading spinner removed

                try {
                    const response = await GetAppInformation({ empresaid: empresaid });

                    if (response && response.items && response.items.appForm) {
                        const appFormData = response.items.appForm;

                        setclientInformationForm(prevForm => ({
                            ...prevForm,
                            AppCategory: appFormData.categoria || '',
                            ReservationType: appFormData.tipoReservacion || '',
                            AppWebLink: appFormData.paginaWeb || '',
                            AppShortDescription: appFormData.descripcionBreve || '',
                            AppInstagram: appFormData.instagram || '',
                            AppPrivacyPolices: appFormData.politicaPrivacidad || '',
                            AppDescription: appFormData.descripcionCompleta || '',
                        }));
                    }
                } catch (error) {
                    console.error('Error loading app information:', error);
                }
            }
        };

        loadAppInformation();
    }, [empresaid, loadDataFromAPI, setclientInformationForm]);

    return (
        <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
            <Grid item xs={3}>
                <CustomTextField
                    error={!!validationErros.AppCategory}
                    select
                    fullWidth
                    label='Categoria de servicios'
                    defaultValue={clientInformationForm.AppCategory}
                    helperText={validationErros.AppCategory || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppCategory}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        AppCategory: e.target.value.toString()
                    }))}
                >
                    {Category.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>{cat.category}</MenuItem>
                    ))}
                    <MenuItem value={2}>Intercambio APP</MenuItem>
                    <MenuItem value={3}>Intercambio Licencias Mensuales APP</MenuItem>
                    <MenuItem value={4}>Intercambia App y Licencias Mensuales</MenuItem>
                    <MenuItem value={5}>Solo Transacciones</MenuItem>
                </CustomTextField>
            </Grid>

            <Grid item xs={3}>
                <CustomTextField 
                    select
                    fullWidth
                    style={{ width: '100%' }}
                    label='Tipo de App'
                    size='small'
                    defaultValue={clientInformationForm?.ReservationType}
                    value={clientInformationForm?.ReservationType}
                    disabled={disabled}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        ReservationType: e.target.value
                    }))}
                    className='is-[250px]'
                >
                    <MenuItem value={'0'} >
                        {/* Ventafiel-R */}
                        Restaurante
                    </MenuItem>
                    <MenuItem value={'1'} >
                        {/* Ventafiel-PS */}
                        Servicios Profesionales
                    </MenuItem>
                    <MenuItem value={'2'} >
                        {/* Ventafiel-ES */}
                        Servicios Empresariales
                    </MenuItem>
                    <MenuItem value={'3'} >
                        Industria
                    </MenuItem>
                    <MenuItem value={'4'} >
                        Tienda
                    </MenuItem>
                </CustomTextField>
            </Grid>

            <Grid item xs={6}>
                <CustomTextField
                    error={!!validationErros.AppWebLink}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppWebLink}
                    defaultValue={clientInformationForm.AppWebLink}
                    helperText={validationErros.AppWebLink || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppWebLink}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        AppWebLink: e.target.value
                    }))}
                />
            </Grid>

            <Grid item xs={6}>
                <CustomTextField
                    error={!!validationErros.AppShortDescription}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppShortDescription}
                    defaultValue={clientInformationForm.AppShortDescription}
                    helperText={validationErros.AppShortDescription || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppShortDescription}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        AppShortDescription: e.target.value
                    }))}
                />
            </Grid>

            <Grid item xs={3}>
                <CustomTextField
                    error={!!validationErros.AppInstagram}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppInstagram}
                    defaultValue={clientInformationForm.AppInstagram}
                    helperText={validationErros.AppInstagram || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppInstagram}
                    onChange={(e) => OnInstagramChange(e.target.value)}
                />
            </Grid>

            <Grid item xs={3}>
                <CustomTextField
                    error={!!validationErros.AppPrivacyPolices}
                    fullWidth
                    label={TraduccionPages(params).CRM.FormApp.AppPrivacyPolices}
                    defaultValue={clientInformationForm.AppPrivacyPolices}
                    helperText={validationErros.AppPrivacyPolices || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppPrivacyPolices}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        AppPrivacyPolices: e.target.value
                    }))}
                />
            </Grid>

            <Grid item xs={12}>
                <CustomTextField
                    error={!!validationErros.AppDescription}
                    fullWidth
                    multiline
                    rows={5}
                    label={TraduccionPages(params).CRM.FormApp.AppDescription}
                    defaultValue={clientInformationForm.AppDescription}
                    helperText={validationErros.AppDescription || ''}
                    id='validation-error-helper-text'
                    value={clientInformationForm.AppDescription}
                    onChange={(e) => setclientInformationForm(prevForm => ({
                        ...prevForm,
                        AppDescription: e.target.value
                    }))}
                />
            </Grid>
        </Grid>
    );
};

export default AppInformationForm;
