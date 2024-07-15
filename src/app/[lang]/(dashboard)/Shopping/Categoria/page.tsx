import TablaCategoria from '@/components/E-Commerce/Categoria/TablaCategoria'

function Categoria() {
  const data: any[] = [
    {
      categoria: 'Smart Phone',
      categoriaDescripcion: 'Choose from wide range of smartphones online at best prices.',
      imagenCategoria:
        'https://s3-alpha-sig.figma.com/img/7ef0/0eab/d5bca52916749e53fed352d4cbcb6e14?Expires=1721606400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=OMYdlCrb8WyqzEpbU7XJW9uQSWiarAeitZwsN85dYHue5Nalr-QL0ZkNUK6uTi5laKJnPLzKpe0s0j~WvMZc9jjZLm4vB0Va4f8o5A5Xez4hd63fYZMy8whNPbWIDA98L4GtM7MI-yICXN~3O6DkZQs5U9vJPZzAfHrt6D3M1lIclMuxClRKP-~Gg8YKOc-y33w3DFj~C62w3zSl8uhcr6ES1Fj~Q~KcycxCaj-Hg67h-p3HXPPgL29hQ4tou4vBG-Q21n8BM4NraRu6JvDIPJ1dnnDFRVwTMIs7vECATxbQ5g2lzC0PlUFdY4u2xO8Lw7A7tYyHg-ixSkaLeW9P4w__',
      totalProductos: 12548,
      totalGanacias: 98784
    },
    {
      categoria: 'Clothing, Shoes, and jewellery',
      categoriaDescripcion: 'Fashion for a wide selection of clothing, shoes, jewellery and watches.',
      imagenCategoria:
        'https://s3-alpha-sig.figma.com/img/4f90/1f37/a0ed163a95d65c696f8b6df4577fcdbb?Expires=1721606400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=Wp7pQXXCXSx6MgLb92It95msuGHVIuTMK4uVSA48w5yUDQWaL-qbWGlAu10l0uoIK-8DZUYZw2fBnHxXjnL7VyIy2ycTyOj1Q11WsvsRajeavALSUvipcsweJzs4g4xtpvWXJZfT2r1-MtxeKI-w-nnUZo6piqlO62PpsqfxE9sscKF3~DZazTew1EAfT2ZJqdyPJtlDeonAjnM6Ht6UkMPovbdWXD5gdA7x7AaokzHS4Bn89cwnwNaaMnWRwzsk5KYwO9RT7PXZzh2GzOVqkEMebtt~dmMv~8kgBfVJ~GrEHC2uUk7d2k15J5k~qNflqgAQlAgJ8FO-9ewtK1VTOg__',
      totalProductos: 4689,
      totalGanacias: 45627
    },
    {
      categoria: 'Home and Kitchen',
      categoriaDescripcion: 'Browse through the wide range of Home and kitchen products.',
      imagenCategoria:
        'https://s3-alpha-sig.figma.com/img/0103/27ca/55db8685f35a88e4139d91b6efeea6b7?Expires=1721606400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=pGm~qSUSfdLlQ94-3udOOXWOjrIsnhET88rh8s4dn7xC5nNELjAMMH5VvUYFUfP-~a4iQHvjWo~oqXrH51W8A6NbCTkBRi6-FC4qc1DmWoJeFws8vedyZpwAXyKRb4xsqCpb-wiymoly8C3pDEk3SX22vFehpLWrSLHWs7EdiB-jhkFkv3FTYzPsi7Y9iMGG8HYhMH683ETbQxwlezrLypyToMsTlz3zh-4vrvJvrYP~6Vw-knBzBomqyxrvtkG9rNpyeQT8RV~fitKlWL4~h2abJtzGF~tcGpVotlUOZ9CLum10oSGXFxbu1qrleN46pWXv79hMHY9wk-UddrVpBg__',
      totalProductos: 3859,
      totalGanacias: 12456
    }
  ]

  return (
    <div>
      <TablaCategoria tableData={data} />
    </div>
  )
}

export default Categoria
