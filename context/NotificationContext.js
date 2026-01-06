import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useSettings } from './SettingsContext';

// Configuración Global de Notificaciones (Para que se muestren en foreground)
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowList: true,
    }),
});

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const lastNotificationTime = useRef({});
    
    // Consumir configuración
    const { settings } = useSettings();

    // Config Inicial (Permisos)
    useEffect(() => {
        (async () => {
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') {
                console.log('Permiso de notificaciones denegado');
            }
        })();
    }, []);

    // Enviar Alerta
    const sendAlert = async (title, body, type = 'info') => {
        const now = Date.now();
        const lastTime = lastNotificationTime.current[title] || 0;

        // Debounce de 5s
        if (now - lastTime > 5000) {
            
            console.log(`[NotificationContext] Trying to send alert: ${title}`);
            console.log(`[NotificationContext] Config enabled?: ${settings.notificationsEnabled} (${typeof settings.notificationsEnabled})`);

            // 1. Push Local (SOLO SI ESTÁ HABILITADO)
            if (settings.notificationsEnabled) {
                try {
                    await Notifications.scheduleNotificationAsync({
                        content: { title, body, sound: true },
                        trigger: null,
                    });
                } catch (error) {
                    console.error("Error scheduling notification:", error);
                }
            } else {
                console.log("Notificación Push omitida por configuración de usuario.");
            }

            // 2. Guardar en Historial
            const newNotif = {
                id: `${now}-${Math.random().toString(36).substr(2, 9)}`, // ID único
                title,
                body,
                timestamp: now,
                read: false,
                type // 'warning', 'danger', 'info'
            };

            setNotifications(prev => [newNotif, ...prev]);
            setUnreadCount(prev => prev + 1);
            
            // Actualizar tiempo para este título específico
            lastNotificationTime.current[title] = now;
        }
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    const clearAll = () => {
        setNotifications([]);
        setUnreadCount(0);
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
