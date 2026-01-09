// ...existing code...

export const GetTasksDetailsObjectivesReport = async (
  taskCode: string,
  objectiveId: number,
  negotiationId: number,
  prospectId: number,
  customerCode: string,
  currentUserId: number,
  companySelected: string
) => {
  const params = new URLSearchParams({
    TaskCode: taskCode,
    ObjectiveId: objectiveId.toString(),
    NegotiationId: negotiationId.toString(),
    ProspectId: prospectId.toString(),
    CustomerCode: customerCode,
    currentUserId: currentUserId.toString(),
    CompanySelected: companySelected
  })

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/CRM/Negociaciones/GetTasksDetailsObjectivesReport?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    throw new Error('Error al obtener el detalle de tareas')
  }

  return response.json()
}
