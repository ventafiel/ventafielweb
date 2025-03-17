import PanelCards from "@/components/LineaDeCredito/Provedor/Panel/PanelCards";
import { getServerMode } from '@/@core/utils/serverHelpers'

export default function CreditLine() {
  const serverMode = getServerMode();


  return (
    <PanelCards serverMode={serverMode} />
  )
}

