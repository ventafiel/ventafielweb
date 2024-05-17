import { useDataEmpresa } from './dataStore'

export const useEmpresaid = () => {
  const empresaid = useDataEmpresa(state => state.empresaid)

  return empresaid
}
