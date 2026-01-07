import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';

const ConfigRow = ({ label, value, onChange, unit, disabled }) => (
    <View style={[styles.row, disabled && styles.disabledRow]}>
        <Text style={[styles.label, disabled && {color: '#999'}]}>{label}</Text>
        <View style={styles.inputContainer}>
            <TextInput 
                style={[styles.input, disabled && {color: '#999'}]} 
                value={String(value)}
                onChangeText={onChange}
                keyboardType="numeric"
                editable={!disabled}
            />
            <Text style={[styles.unit, disabled && {color: '#999'}]}>{unit}</Text>
        </View>
    </View>
);

const AlertSettingsScreen = ({ navigation }) => {
    const { settings, updateSettings, resetSettings } = useSettings();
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
        
        // Mostrar banner de éxito
        setShowSuccess(true);
        setTimeout(() => {
            setShowSuccess(false);
            navigation.goBack();
        }, 1500); // 1.5s then go back
    };

    const handleReset = () => {
        Alert.alert(
            "Restaurar",
            "¿Volver a los valores predeterminados?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Sí, restaurar", onPress: async () => {
                    await resetSettings();
                    setCustomMode(false);
                }}
            ]
        );
    };

    const updateVal = (key, val) => {
        setLocalSettings(prev => ({ ...prev, [key]: val }));
    };

    return (
        <KeyboardAvoidingView 
            style={{ flex: 1 }} 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
        >
            <View style={{flex: 1}}>
                <ScrollView style={styles.container}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.title}>Parametrización</Text>
                    </View>

                    {/* ... (Existing Code: MasterSection, Sections...) */}
                    <View style={styles.masterSection}>
                        <View style={styles.masterRow}>
                            <View>
                                <Text style={styles.masterLabel}>Modo Avanzado</Text>
                                <Text style={styles.masterSub}>Definir umbrales personalizados</Text>
                            </View>
                            <Switch 
                                value={customMode}
                                onValueChange={setCustomMode}
                                trackColor={{ false: "#ccc", true: COLORS.primary }}
                            />
                        </View>
                        {!customMode && (
                            <View style={styles.infoBox}>
                                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} />
                                <Text style={styles.infoText}>
                                    Los valores están bloqueados en el estándar recomendado. Activa el modo avanzado para editar.
                                </Text>
                            </View>
                        )}
                    </View>
    
                    <View style={styles.section}>
                        <Text style={styles.sectionHeader}>🧪 pH del Agua</Text>
                        <ConfigRow label="Mínimo" value={localSettings.phMin} onChange={v => updateVal('phMin', v)} unit="pH" disabled={!customMode} />
                        <ConfigRow label="Máximo" value={localSettings.phMax} onChange={v => updateVal('phMax', v)} unit="pH" disabled={!customMode} />
                    </View>
    
                    <View style={styles.section}>
                        <Text style={styles.sectionHeader}>⚡ Conductividad</Text>
                        <ConfigRow label="Mínimo" value={localSettings.ceMin} onChange={v => updateVal('ceMin', v)} unit="mS" disabled={!customMode} />
                        <ConfigRow label="Máximo" value={localSettings.ceMax} onChange={v => updateVal('ceMax', v)} unit="mS" disabled={!customMode} />
                    </View>
    
                     <View style={styles.section}>
                        <Text style={styles.sectionHeader}>🌡️ Temperatura (Max)</Text>
                        <ConfigRow label="Alerta >" value={localSettings.tempMax} onChange={v => updateVal('tempMax', v)} unit="°C" disabled={!customMode} />
                    </View>
    
                    <View style={styles.section}>
                        <Text style={styles.sectionHeader}>💧 Nivel de Agua (Min)</Text>
                         <ConfigRow label="Alerta <" value={localSettings.waterMin} onChange={v => updateVal('waterMin', v)} unit="%" disabled={!customMode} />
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
