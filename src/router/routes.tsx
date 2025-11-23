import Layout from "../layout/admin-Layout/layout";
import { paths } from "../config/paths";
import {
  AddPlans,
  AddUserForm,
  Chat,
  Dashboard,
  EditPlans,
  EditPrompt,
  EditUserForm,
  Login,
  Prompt,
  Tokens,
  UserDetails,
  Users,
} from "../pages";
import { Navigate } from "react-router-dom";
import PromptTable from "../pages/prompt-list";
import Plans from "../pages/plans";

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
        element: <Dashboard />,
      },
      {
        path: paths.app.users.path,
        element: <Users />,
      },

      {
        path: paths.app.tokens.path,
        element: <Tokens />,
      },
      {
        path: paths.app.plans.root.path,
        element: <Plans />,
      },
      {
        path: paths.app.plans.addPlans.path,
        element: <AddPlans />,
      },
      {
        path: paths.app.plans.editPlans.path,
        element: <EditPlans />,
      },

      {
        path: paths.app.prompt.root.path,
        element: <PromptTable />,
      },
      {
        path: paths.app.prompt.addPrompt.path,
        element: <Prompt />,
      },
      {
        path: paths.app.prompt.editPrompt.path,
        element: <EditPrompt />,
      },

      {
        path: paths.app.addUser.path,
        element: <AddUserForm />,
      },
      {
        path: paths.app.userDetails.path,
        element: <UserDetails />,
      },
      {
        path: paths.app.editUser.path,
        element: <EditUserForm />,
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
    ],
  },
  {
    path: "*",
    element: <Navigate to={paths.auth.login.path} />,
  },
];

export default routes;
