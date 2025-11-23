import React from 'react';
import LoginForm from '../../components/auth/LoginForm';
// import { getAdminToken } from '../../utils/storage';
// import { Navigate } from 'react-router-dom';
// import { paths } from '../../config/paths';
import backgroundimage from '../../assets/backgroundimage.png'

const LoginPage: React.FC = () => {
  // const token = getAdminToken()

  // if(token) return  <Navigate to={paths.app.users.getHref()} />

  return (
    <div className="min-h-screen   flex items-center justify-center"
        style={{ backgroundImage: `url(${backgroundimage})`}}>
      <div className="w-[600px] p-8">
        <LoginForm />
      </div>
    </div>
  );
};

export default LoginPage;
