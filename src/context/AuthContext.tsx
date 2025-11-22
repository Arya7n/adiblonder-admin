import { createContext, useContext, useEffect, useState } from 'react';

import type { ReactNode } from 'react';

type User = { id: string; name: string } | null;
const userd = {
    id: "364",
    name: "aryan"
}
interface AuthContextType {
    user: User;
    login: (user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User>(userd);

    const login = (user: User) => setUser(user);
    const logout = () => setUser(null);

    useEffect(()=>{
        // if tkrn redirect 
    //    const user = austhecart()
    // if(user){setUser}
    // token remove redurect to login pager
    },[])

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
