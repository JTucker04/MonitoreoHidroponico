import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useSettings } from './SettingsContext';
import { useAuth } from './AuthContext';
import { saveNotification, subscribeToNotifications, clearNotifications, markNotificationsRead } from '../services/firebaseService';
import { auth } from '../constants/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_CACHE_KEY = 'NOTIFICATIONS_CACHE';

// Configuración Global de Notificaciones
// MODIFICADO: No mostrar banner ni sonido si la app está abierta (Foreground)
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: false, // No interrumpir al usuario
        shouldPlaySound: false,  // Silencio en foreground
        shouldSetBadge: false,
        shouldShowList: true,
    }),
});

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const lastNotificationTime = useRef({});
    
    // Consumir configuración y usuario
    const { settings } = useSettings();
    const { user } = useAuth(); // Necesitamos el usuario para saber dónde guardar/leer

    // Config Inicial (Permisos y Caché Local)
    useEffect(() => {
        (async () => {
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') {
                console.log('Permiso de notificaciones denegado');
            }
            
            // Cargar Caché Local Inicial
            try {
                const cached = await AsyncStorage.getItem(NOTIFICATIONS_CACHE_KEY);
                if (cached) {
                    console.log("[NotificationContext] Loaded notifications from local cache.");
                    const parsed = JSON.parse(cached);
                    setNotifications(parsed);
                    setUnreadCount(parsed.filter(n => !n.read).length);
                }
            } catch (e) {
                console.error("Error loading notification cache:", e);
            }
        })();
    }, []);

    // Suscripción a Firebase (Lectura) + Actualizar Caché
    useEffect(() => {
        let unsubscribe = () => {};

        if (user && user.uid) {
            console.log(`[NotificationContext] Subscribing to notifications for ${user.email}`);
            unsubscribe = subscribeToNotifications(
                user.uid, 
                (data) => {
                    setNotifications(data);
                    // Update Cache
                    AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(data)).catch(err => console.error("Cache save error", err));
                    
                    const unread = data.filter(n => !n.read).length;
                    setUnreadCount(unread);
                },
                (error) => console.error("Error fetching notifications:", error)
            );
        }
        
        return () => unsubscribe();
    }, [user]);

    // Enviar Alerta
    const sendAlert = async (title, body, type = 'info') => {
        const now = Date.now();
        const lastTime = lastNotificationTime.current[title] || 0;

        // Debounce logs
        if (now - lastTime <= 5000) {
            console.log(`[NotificationContext] Alert '${title}' throttled (Debounce < 5s).`);
            return;
        }

        console.log(`[NotificationContext] Processing alert: ${title}`);
        console.log(`[NotificationContext] Settings: Notifications Enabled = ${settings.notificationsEnabled}`);

        // 1. Push Local (SOLO SI ESTÁ HABILITADO)
        if (settings.notificationsEnabled) {
            try {
                await Notifications.scheduleNotificationAsync({
                    content: { title, body, sound: true },
                    trigger: null,
                });
                console.log("[NotificationContext] Local Push scheduled.");
            } catch (error) {
                console.error("[NotificationContext] Error scheduling notification:", error);
            }
        } else {
            console.log("[NotificationContext] Push skipped (user settings).");
        }

        // 2. Guardar en Historial (Nube)
        const newNotif = {
            id: `${now}-${Math.random().toString(36).substr(2, 9)}`, // ID único
            title,
            body,
            timestamp: now,
            read: false,
            type // 'warning', 'danger', 'info'
        };

        // OPTIMISTIC UPDATE: Mostrar inmediatamente en UI local
        setNotifications(prev => [newNotif, ...prev]);
        setUnreadCount(prev => prev + 1);

        // Guardar en Nube si hay usuario (Contexto o Directo de Firebase)
        const currentUser = user || auth.currentUser; 
        
        if (currentUser && currentUser.uid) {
             console.log(`[NotificationContext] Saving to Firebase for user ${currentUser.uid}...`);
             saveNotification(currentUser.uid, newNotif)
                 .then(() => console.log("[NotificationContext] Saved to Firebase successfully."))
                 .catch(e => console.error("[NotificationContext] Firebase Save Error:", e));
        } else {
             console.warn("[NotificationContext] No user logged in. Notification saved LOCALLY only.");
        }
        
        // Actualizar tiempo para este título específico
        lastNotificationTime.current[title] = now;
    };

    const markAllAsRead = () => {
        // 1. Optimistic Update (Local UI + Cache)
        const updated = notifications.map(n => ({ ...n, read: true }));
        setNotifications(updated);
        setUnreadCount(0);
        AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(updated)).catch(e => console.error(e));

        // 2. Sync with Firebase
        if (user && user.uid) {
            markNotificationsRead(user.uid, notifications);
        }
    };

    const clearAll = () => {
        if (user && user.uid) {
            clearNotifications(user.uid);
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
    };

    return (
        <NotificationContext.Provider value={{ 
            notifications, 
            unreadCount, 
            sendAlert, 
            markAllAsRead, 
            clearAll 
        }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);
