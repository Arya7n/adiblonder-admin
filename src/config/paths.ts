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
      getHref: () => '/admin/',
    },
    dashboard: {
      path: 'dashboard',
      getHref: () => '/admin/dashboard',
    },
    users: {
      path: 'users',
      getHref: () => '/admin/users',
    },
    tokens: {
      path: 'tokens',
      getHref: () => '/admin/tokens',
    },
    plans: {
      root: {
      path: 'plans',
      getHref: () => '/admin/plans',
    },
    addPlans: {
     path: 'plans/add',
      getHref: () => '/admin/plans/add',
    },
    editPlans: {
      path: 'plans/edit/:planId',
      getHref: (id: string) => `/admin/plans/edit/${id}`,
  },
},

    userDetails :{
      path: 'user-details/:id',
      getHref: (id : any) => `/admin/user-details/${id}`,
    },
    prompt : {
      root : {
        path : 'prompt',
        getHref : () => '/admin/prompt',
      },
     
      addPrompt : {
        path: 'prompt/add',
        getHref: () => '/admin/prompt/add',
      },
      editPrompt : {
        path: 'prompt/edit/:id',
        getHref: (id : string) => `/admin/prompt/edit/${id}`,
      }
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
