import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';

import { useTheme } from '../context/ThemeContext';

const ConfigRow = ({ label, value, onChange, unit, disabled, colors, isDarkMode }) => {
    const rowBg = disabled 
        ? (isDarkMode ? '#222' : '#f5f5f5') 
        : colors.cardBg;
    const textColor = disabled ? '#888' : colors.textPrimary;
    const unitColor = disabled ? '#888' : colors.textSecondary;

    return (
        <View style={[styles.row, { backgroundColor: rowBg }]}>
            <Text style={[styles.label, { color: textColor }]}>{label}</Text>
            <View style={[styles.inputContainer, { borderBottomColor: colors.borderColor }]}>
                <TextInput 
                    style={[styles.input, { color: textColor }]} 
                    value={String(value)}
                    onChangeText={onChange}
                    keyboardType="numeric"
                    editable={!disabled}
                    placeholderTextColor="#888"
                />
                <Text style={[styles.unit, { color: unitColor }]}>{unit}</Text>
            </View>
        </View>
    );
};

import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';

// ... ConfigRow component ...

const AlertSettingsScreen = ({ navigation }) => {
    const { settings, updateSettings, resetSettings } = useSettings();
    const { colors, isDarkMode } = useTheme(); // Hook de tema
    
    // ... logic ...
    const [localSettings, setLocalSettings] = useState(settings);
    const [customMode, setCustomMode] = useState(settings.customAlerts);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        setLocalSettings(settings);
        setCustomMode(settings.customAlerts);
    }, [settings]);

    const handleSave = async () => {
        if (parseFloat(localSettings.phMin) >= parseFloat(localSettings.phMax)) {
            Alert.alert("Error", "El pH Mínimo debe ser menor al Máximo");
            return;
        }
        
        await updateSettings({ ...localSettings, customAlerts: customMode });
        
        setShowSuccess(true);
        setTimeout(() => {
            setShowSuccess(false);
            navigation.goBack();
        }, 1500); 
    };

    const handleReset = () => {
        Alert.alert("Restaurar", "¿Volver a los valores predeterminados?", [
            { text: "Cancelar", style: "cancel" },
            { text: "Sí, restaurar", onPress: async () => {
                await resetSettings();
                setCustomMode(false);
            }}
        ]);
    };

    const updateVal = (key, val) => {
        setLocalSettings(prev => ({ ...prev, [key]: val }));
    };

    // Estilos dinámicos
    const containerStyle = { backgroundColor: colors.background };
    const headerStyle = { backgroundColor: colors.cardBg, paddingTop: SIZES.padding * 2 };
    const textPrimary = { color: colors.textPrimary };
    const textSecondary = { color: colors.textSecondary };
    const cardStyle = { backgroundColor: colors.cardBg };

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: colors.background}} edges={['top', 'left', 'right']}>
            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
            >
                <View style={{flex: 1}}>
                    <ScrollView style={[styles.container, containerStyle]}>
                        <View style={[styles.header, headerStyle]}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color={isDarkMode ? 'white' : COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={[styles.title, textPrimary]}>Parametrización</Text>
                    </View>

                    <View style={[styles.masterSection, cardStyle]}>
                        <View style={styles.masterRow}>
                            <View>
                                <Text style={[styles.masterLabel, textPrimary]}>Modo Avanzado</Text>
                                <Text style={[styles.masterSub, textSecondary]}>Definir umbrales personalizados</Text>
                            </View>
                            <Switch 
                                value={customMode}
                                onValueChange={setCustomMode}
                                trackColor={{ false: "#ccc", true: COLORS.primary }}
                            />
                        </View>
                        {!customMode && (
                            <View style={[styles.infoBox, { backgroundColor: isDarkMode ? '#333' : '#f0f0f0' }]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
                                <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                                    Los valores están bloqueados en el estándar recomendado. Activa el modo avanzado para editar.
                                </Text>
                            </View>
                        )}
                    </View>
    
                    <View style={styles.section}>
                        <Text style={[styles.sectionHeader, textSecondary]}>🧪 pH del Agua</Text>
                        <ConfigRow label="Mínimo" value={localSettings.phMin} onChange={v => updateVal('phMin', v)} unit="pH" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                        <ConfigRow label="Máximo" value={localSettings.phMax} onChange={v => updateVal('phMax', v)} unit="pH" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                    </View>
    
                    <View style={styles.section}>
                        <Text style={[styles.sectionHeader, textSecondary]}>⚡ Conductividad</Text>
                        <ConfigRow label="Mínimo" value={localSettings.ceMin} onChange={v => updateVal('ceMin', v)} unit="mS" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                        <ConfigRow label="Máximo" value={localSettings.ceMax} onChange={v => updateVal('ceMax', v)} unit="mS" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                    </View>
    
                     <View style={styles.section}>
                        <Text style={[styles.sectionHeader, textSecondary]}>🌡️ Temperatura (Max)</Text>
                        <ConfigRow label="Alerta >" value={localSettings.tempMax} onChange={v => updateVal('tempMax', v)} unit="°C" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                    </View>

                    <View style={styles.section}>
                        <Text style={[styles.sectionHeader, textSecondary]}>💧 Humedad Relativa</Text>
                        <ConfigRow label="Mínimo" value={localSettings.humidityMin} onChange={v => updateVal('humidityMin', v)} unit="%" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                        <ConfigRow label="Máximo" value={localSettings.humidityMax} onChange={v => updateVal('humidityMax', v)} unit="%" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                    </View>
    
                    <View style={styles.section}>
                        <Text style={[styles.sectionHeader, textSecondary]}>💧 Nivel de Agua (Min)</Text>
                         <ConfigRow label="Alerta <" value={localSettings.waterMin} onChange={v => updateVal('waterMin', v)} unit="%" disabled={!customMode} colors={colors} isDarkMode={isDarkMode} />
                    </View>
    
                    <View style={{ marginBottom: 40 }}>
                        {customMode && (
                            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                                <Text style={styles.saveButtonText}>Guardar Cambios</Text>
                            </TouchableOpacity>
                        )}
                         <TouchableOpacity onPress={handleReset} style={{ alignItems: 'center', marginTop: 15 }}>
                             <Text style={{ color: COLORS.danger, fontWeight: 'bold' }}>Restaurar Valores por Defecto</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                {/* Toast Success UI */}
                {showSuccess && (
                     <View style={styles.toastContainer}>
                        <Ionicons name="checkmark-circle" size={24} color="white" />
                        <Text style={styles.toastText}>Configuración guardada correctamente</Text>
                    </View>
                )}
            </View>
        </KeyboardAvoidingView>
    </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9' },
    header: { flexDirection: 'row', alignItems: 'center', padding: SIZES.padding, paddingTop: SIZES.padding * 2, backgroundColor: 'white', elevation: 2 },
    backButton: { marginRight: 15 },
    title: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
    masterSection: { margin: 20, backgroundColor: 'white', borderRadius: 12, padding: 15, elevation: 1 },
    masterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    masterLabel: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    masterSub: { fontSize: 13, color: '#666' },
    infoBox: { flexDirection: 'row', marginTop: 15, backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8, alignItems: 'center' },
    infoText: { marginLeft: 10, color: '#666', fontSize: 13, flex: 1 },
    section: { marginHorizontal: 20, marginBottom: 15 },
    sectionHeader: { fontSize: 14, fontWeight: 'bold', color: COLORS.secondary, marginBottom: 10, textTransform: 'uppercase' },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 8, elevation: 1 },
    disabledRow: { backgroundColor: '#f5f5f5', elevation: 0 },
    label: { fontSize: 15, color: '#333' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#ddd' },
    input: { fontSize: 16, fontWeight: 'bold', padding: 5, minWidth: 50, textAlign: 'center', color: COLORS.primary },
    unit: { fontSize: 14, color: '#999', marginLeft: 5 },
    saveButton: { marginHorizontal: 20, backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    // Toast Styles
    toastContainer: {
        position: 'absolute',
        bottom: 50,
        left: 20,
        right: 20,
        backgroundColor: COLORS.success,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        justifyContent: 'center',
    },
    toastText: {
        color: 'white',
        fontWeight: 'bold',
        marginLeft: 10,
        fontSize: 16
    }
});

export default AlertSettingsScreen;
