import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DelayedMaskPasswordInput = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    styles: propStyles,
    noLabel = false
}) => {
    // Estado para controlar la visibilidad de la contraseña
    const [isVisible, setIsVisible] = useState(false);

    const containerStyle = propStyles?.inputContainer 
        ? [styles.defaultContainer, propStyles.inputContainer] 
        : styles.defaultContainer;
    
    const inputStyle = propStyles?.input 
        ? [styles.defaultInput, propStyles.input] 
        : styles.defaultInput;

    return (
        <View style={{ marginBottom: noLabel ? 0 : 15 }}>
            {!noLabel && <Text style={propStyles?.label || styles.label}>{label}</Text>}
            <View style={containerStyle}>
                <TextInput
                    style={inputStyle}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#888"
                    autoCapitalize="none"
                    // LOGICA ESTANDAR DE SEGURIDAD
                    // Si isVisible es true, secureTextEntry es false (se ve el texto)
                    // Si isVisible es false, secureTextEntry es true (se oculta con puntos del sistema)
                    secureTextEntry={!isVisible} 
                />
                <TouchableOpacity onPress={() => setIsVisible(!isVisible)} style={{ padding: 10 }}>
                    {/* 
                      Icono: 
                      - Si está VISIBLE -> mostrar "eye-off" (para indicar acción de ocultar)
                      - Si está OCULTO -> mostrar "eye" (para indicar acción de ver)
                    */}
                    <Ionicons name={isVisible ? "eye-off" : "eye"} size={24} color="#666" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 5 },
    defaultContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: 'white', 
        borderRadius: 8, 
        borderWidth: 1, 
        borderColor: '#ddd', 
        overflow: 'hidden' 
    },
    defaultInput: { 
        flex: 1, 
        padding: 12, 
        fontSize: 16, 
        color: '#333' 
    }
});

export default DelayedMaskPasswordInput;
