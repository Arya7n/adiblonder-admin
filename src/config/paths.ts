export const paths = {
  home: {
    path: '/',
    getHref: () => '/',
  },

  auth: {
    login: {
      path: '/admin/login',
      getHref: () => `/admin/login`,
    }
  },

  app: {
    root: {
      path: '/admin',
      getHref: () => '/admin',
    },
    dashboard: {
      path: '',
      getHref: () => '/admin',
    },
    users: {
      path: 'users',
      getHref: () => '/admin/users',
    },
    addUser : {
      path:'users/add-user',
      getHref: () => '/admin/users/add-user',
    },
    editUser : {
      path:'users/edit-user/:id',
      getHref: (id: string) => `/admin/users/edit-user/${id}`
    },
    chats:  {
      root : {
        path: 'chats',
        getHref: () => '/admin/chats',
      },
      single: {
         path: ':chatId',
          getHref: (chatId : string) => `/admin/chats/${chatId}`,
      }
     
    },
  },
} as const;