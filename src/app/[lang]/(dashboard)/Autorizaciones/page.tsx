import { redirect } from 'next/navigation'

export default function AutorizacionesRoot({ params }: { params: { lang: string } }) {
    redirect(`/${params.lang}/Autorizaciones/Calendario`)
}
