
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
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AppRoutes() {
  const element = useRoutes(routes);
  return element;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </Router>
  );
}

export default App;
