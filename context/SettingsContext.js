import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsContext = createContext();

export const DEFAULT_SETTINGS = {
    // Water
    waterMin: 20,
    
    // pH
    phMin: 5.5,
    phMax: 6.5,
    
    // Temp
    tempMin: 18,
    tempMax: 26,
    tempCriticalMin: 10,
    tempCriticalMax: 28,

    // CE
    ceMin: 0.8,
    ceMax: 3.0,

    // Humidity
    humidityMin: 40,
    humidityMax: 80,

    customAlerts: false, // Si es falso, los inputs estarán deshabilitados visualmente
    notificationsEnabled: true,
    tankCapacity: '50'
};

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);

    // Cargar config al inicio
    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const saved = await AsyncStorage.getItem('userSettings');
            if (saved) {
                setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
            }
        } catch (e) {
            console.error("Error loading settings", e);
        } finally {
            setLoading(false);
        }
    };

    const updateSettings = async (newSettings) => {
        try {
            const updated = { ...settings, ...newSettings };
            setSettings(updated);
            await AsyncStorage.setItem('userSettings', JSON.stringify(updated));
        } catch (e) {
            console.error("Error saving settings", e);
        }
    };

    const resetSettings = async () => {
        try {
            setSettings(DEFAULT_SETTINGS);
            await AsyncStorage.removeItem('userSettings');
        } catch (e) {
            console.error("Reset error", e);
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, resetSettings, loading }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => useContext(SettingsContext);
