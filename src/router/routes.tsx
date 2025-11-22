import Layout from "../layout/admin-Layout/layout";
import { paths } from "../config/paths";
import { AddUserForm, Chat, Dashboard, EditUserForm, Login, Users } from "../pages";
import { Navigate } from "react-router-dom";

const routes = [
  {
    path: paths.home.path,
    element: <Navigate to={paths.auth.login.path} />,
  },
  {
    path: paths.auth.login.path,
    element: <Login />,
  },
  {
    path: paths.app.root.path,
    element: (
      // <ProtectedRoute>
        <Layout />
      // </ProtectedRoute>
    ),
    children: [
      {
        path: paths.app.dashboard.path,
        element: <Dashboard />
      },
      {
        path: paths.app.users.path,
        element: <Users />
      },
      {
        path: paths.app.addUser.path,
        element: <AddUserForm />
      },
      {
        path: paths.app.editUser.path,
        element: <EditUserForm />
      },
      {
        path: paths.app.chats.root.path,
        element: <Chat />,
        children: [
          {
            path: paths.app.chats.single.path,
            element: <Chat />,
          },
        ],
      },
    ]
  },
  {
    path: '*',
    element: <Navigate to={paths.auth.login.path} />,
  },
];

export default routes;
