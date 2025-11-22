
// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         {/* Public Route */}
//         <Route path="/" element={<LoginPage />} />
//         <Route path="/login" element={<LoginPage />} />

//         {/* Admin Panel Routes with Sidebar & Header */}
//         <Route
//           path="/admin/users"
//           element={
//             <Layout>
//               <Users />
//             </Layout>
//           }
//         />
//         <Route
//           path="/admin/chats"
//           element={
//             <Layout>
//               <Chats />
//             </Layout>
//           }
//         />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;

import { BrowserRouter as Router, useRoutes } from 'react-router-dom';
import routes from './router/routes';
import { AuthProvider } from './context/AuthContext';

function AppRoutes() {
  const element = useRoutes(routes);
  return element;
}

function App() {
  return (
  <AuthProvider>
    <Router>
      <AppRoutes />
    </Router>
    </AuthProvider>
  );
}

export default App;