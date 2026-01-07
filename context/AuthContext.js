import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth } from '../constants/firebaseConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log("AuthProvider: Initializing listener");
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            console.log("AuthProvider: User changed", currentUser ? currentUser.email : "null");
            setUser(currentUser);
            setLoading(false);
        });

        // Failsafe como en App.js original
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 2000);

        return () => {
            unsubscribe();
            clearTimeout(timeout);
        };
    }, []);

    const reloadUser = async () => {
        if (auth.currentUser) {
            await auth.currentUser.reload();
            // Forzar actualización copiando el objeto
            setUser({ ...auth.currentUser });
            return auth.currentUser;
        }
    };

    const logout = () => {
        return auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, loading, reloadUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
