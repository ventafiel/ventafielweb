import type { KanbanType } from '@/types/apps/kanbanTypes'

export const db: KanbanType = {
  columns: [
    {
      id: 1,
      title: 'Nueva',
      taskIds: []
    },
    {
      id: 2,
      title: 'Presentación',
      taskIds: []
    },
    {
      id: 3,
      title: 'Cotización',
      taskIds: []
    },
    {
      id: 4,
      title: 'Propuesta',
      taskIds: []
    },
    {
      id: 5,
      title: 'En el cliente',
      taskIds: []
    },
    {
      id: 6,
      title: 'Ganadas',
      taskIds: []
    },
    {
      id: 7,
      title: 'Firmado y Cerrado',
      taskIds: []
    },
    {
      id: 8,
      title: 'Perdida',
      taskIds: []
    },
    {
      id: 9,
      title: 'En Producción y Autorización de Pago',
      taskIds: []
    }
  ],

  tasks: [
    // {
    //   id: 1,
    //   title: 'Research FAQ page UX',
    //   badgeText: ['UX'],
    //   attachments: 4,
    //   comments: 12,
    //   assigned: [
    //     { src: '/images/avatars/1.png', name: 'John Doe' },
    //     { src: '/images/avatars/2.png', name: 'Jane Smith' },
    //     { src: '/images/avatars/3.png', name: 'Robert Johnson' }
    //   ],
    //   dueDate: new Date(new Date().getFullYear(), 11, 30)
    // },
    // {
    //   id: 2,
    //   title: 'Review Javascript code',
    //   badgeText: ['Code Review'],
    //   attachments: 2,
    //   comments: 8,
    //   assigned: [
    //     { src: '/images/avatars/4.png', name: 'Emily Davis' },
    //     { src: '/images/avatars/5.png', name: ' Tom Smith' }
    //   ],
    //   dueDate: new Date(new Date().getFullYear(), 5, 30)
    // },
    // {
    //   id: 3,
    //   title: 'Review completed Apps',
    //   badgeText: ['Dashboard'],
    //   attachments: 8,
    //   comments: 17,
    //   assigned: [
    //     { src: '/images/avatars/6.png', name: 'David Smith' },
    //     { src: '/images/avatars/2.png', name: 'Jane Smith' }
    //   ],
    //   dueDate: new Date(new Date().getFullYear(), 8, 15)
    // },
    // {
    //   id: 4,
    //   title: 'Find new images for pages',
    //   badgeText: ['Images'],
    //   attachments: 10,
    //   comments: 18,
    //   assigned: [
    //     { src: '/images/avatars/6.png', name: 'David Smit' },
    //     { src: '/images/avatars/1.png', name: 'John Doe' },
    //     { src: '/images/avatars/5.png', name: 'Tom Smith' },
    //     { src: '/images/avatars/4.png', name: 'Emily Davis' }
    //   ],
    //   image: '/images/apps/kanban/plant.png',
    //   dueDate: new Date(new Date().getFullYear(), 9, 20)
    // },
    // {
    //   id: 5,
    //   title: 'Forms & tables section',
    //   badgeText: ['App'],
    //   attachments: 5,
    //   comments: 14,
    //   assigned: [
    //     { src: '/images/avatars/3.png', name: 'Robert Johnson' },
    //     { src: '/images/avatars/2.png', name: 'Jane Smith' },
    //     { src: '/images/avatars/1.png', name: 'John Doe' }
    //   ],
    //   dueDate: new Date(new Date().getFullYear(), 10, 10)
    // },
    // {
    //   id: 6,
    //   title: 'Complete charts & maps',
    //   badgeText: ['Charts & Map'],
    //   attachments: 6,
    //   comments: 21,
    //   assigned: [{ src: '/images/avatars/1.png', name: 'John Doe' }],
    //   dueDate: new Date(new Date().getFullYear(), 11, 5)
    // },
    // {
    //   id: 7,
    //   title: 'Complete charts & maps',
    //   badgeText: ['Charts & Map'],
    //   attachments: 6,
    //   comments: 21,
    //   assigned: [{ src: '/images/avatars/1.png', name: 'John Doe' }],
    //   dueDate: new Date(new Date().getFullYear(), 11, 5)
    // },
    // {
    //   id: 8,
    //   title: 'Complete charts & maps',
    //   badgeText: ['Charts & Map'],
    //   attachments: 6,
    //   comments: 21,
    //   assigned: [{ src: '/images/avatars/1.png', name: 'John Doe' }],
    //   dueDate: new Date(new Date().getFullYear(), 11, 5)
    // },

    // // {
    // //   id: 3786,
    // //   title: "The florsheim - WEYCOP SRL",
    // //   badgeText: [
    // //     "Venta de APP",
    // //   ],
    // //   attachments: 0,
    // //   comments: 0,
    // //   assigned: [
    // //     {
    // //       src: "https://apicloud.magycorp.com:48028/docs/687ff69f-36ca-42ea-8c3f-6176a2ec00f7.jpg",
    // //       name: "Alfonso elias",
    // //     },
    // //   ],
    // //   dueDate: new Date("2025-07-21T04:00:00.000Z"),
    // // }

  ]
}


// const FromDB =
// {
//   id: 3786,
//   title: "The florsheim - WEYCOP SRL",
//   badgeText: [
//     "Venta de APP",
//   ],
//   attachments: 0,
//   comments: 0,
//   assigned: [
//     {
//       src: "https://apicloud.magycorp.com:48028/docs/687ff69f-36ca-42ea-8c3f-6176a2ec00f7.jpg",
//       name: "Alfonso elias",
//     },
//   ],
//   dueDate: "2025-07-21T04:00:00.000Z",
// }


// const FromMock = () => {
//   [
//     {
//       id: 1,
//       title: "Research FAQ page UX",
//       badgeText: [
//         "UX",
//       ],
//       attachments: 4,
//       comments: 12,
//       assigned: [
//         {
//           src: "/images/avatars/1.png",
//           name: "John Doe",
//         },
//         {
//           src: "/images/avatars/2.png",
//           name: "Jane Smith",
//         },
//         {
//           src: "/images/avatars/3.png",
//           name: "Robert Johnson",
//         },
//       ],
//       dueDate: "2025-12-30T04:00:00.000Z",
//     },
//   ]
// }
