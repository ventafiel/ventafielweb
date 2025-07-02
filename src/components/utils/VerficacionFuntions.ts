// const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

export const VerficacionFuntions = (OriginPath: string, IdFuntion: string, modulos: any) => {
  const Submodulos = modulos.find((item: any) => OriginPath.includes(item.link))
  const OpcionesDto = Submodulos.opcionesDto.find((item: any) => item.link === OriginPath)

  if (!OpcionesDto) {
    return OpcionesDto?.accionesDtos?.some((item: any) => item.link === IdFuntion)
  } else {
    return false
  }
}
