import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { useAuth } from '../context/AuthContext';
import DelayedMaskPasswordInput from '../components/DelayedMaskPasswordInput';

import { useTheme } from '../context/ThemeContext';

const ChangePasswordScreen = ({ navigation }) => {
    const { user } = useAuth();
    const { colors, isDarkMode } = useTheme(); // Theme Hook
    
    // ... existing state ...
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // ... visibility toggles ...
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);

    const reauthenticate = async (currentPass) => {
        const cred = firebase.auth.EmailAuthProvider.credential(user.email, currentPass);
        return user.reauthenticateWithCredential(cred);
    };

    const handleChangePassword = async () => {
        // ... (Keep existing logic unchanged)
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert("Error", "Por favor completa todos los campos.");
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert("Error", "Las nuevas contraseñas no coinciden.");
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert("Error", "La nueva contraseña debe tener al menos 6 caracteres.");
            return;
        }

        setLoading(true);

        try {
            await reauthenticate(currentPassword);
            await user.updatePassword(newPassword);

            Alert.alert("¡Éxito!", "Tu contraseña ha sido actualizada correctamente.", [
                { text: "OK", onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error(error);
            let errorMessage = "Ocurrió un error al actualizar la contraseña.";

            switch (error.code) {
                case 'auth/wrong-password':
                    errorMessage = "La contraseña actual no es correcta.";
                    break;
                case 'auth/weak-password':
                    errorMessage = "La nueva contraseña es muy débil. Usa al menos 6 caracteres.";
                    break;
                case 'auth/requires-recent-login':
                    errorMessage = "Por seguridad, cierra sesión e ingresa nuevamente para realizar este cambio.";
                    break;
                case 'auth/too-many-requests':
                    errorMessage = "Has intentado muchas veces. Espera unos minutos.";
                    break;
                default:
                    errorMessage = error.message;
            }

            Alert.alert("Error", errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Dynamic Styles
    const containerStyle = { backgroundColor: colors.background };
    const headerStyle = { backgroundColor: colors.cardBg, borderBottomColor: colors.borderColor };
    const titleColor = { color: colors.textPrimary };
    const infoBoxStyle = { backgroundColor: isDarkMode ? '#1e3a1f' : '#e8f5e9' }; // Oscuro con tinte verde
    const infoTextStyle = { color: isDarkMode ? '#81c784' : '#2e7d32' };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
        >
            <ScrollView style={[styles.container, containerStyle]}>
                <View style={[styles.header, headerStyle]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={isDarkMode ? 'white' : COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={[styles.title, titleColor]}>Cambiar Contraseña</Text>
                </View>

                <View style={styles.content}>
                    <View style={[styles.infoBox, infoBoxStyle]}>
                        <Ionicons name="shield-checkmark" size={24} color={isDarkMode ? '#81c784' : COLORS.primary} style={{ marginRight: 10 }} />
                        <Text style={[styles.infoText, infoTextStyle]}>
                            Por seguridad, necesitamos verificar tu contraseña actual antes de realizar cambios.
                        </Text>
                    </View>

                    <PasswordInput 
                        label="Contraseña Actual" 
                        value={currentPassword} 
                        update={setCurrentPassword} 
                        show={showCurrent} 
                        toggle={setShowCurrent} 
                        styles={styles} 
                        colors={colors}
                        isDarkMode={isDarkMode}
                    />

                    <View style={[styles.divider, { backgroundColor: colors.borderColor }]} />

                    <PasswordInput 
                        label="Nueva Contraseña" 
                        value={newPassword} 
                        update={setNewPassword} 
                        show={showNew} 
                        toggle={setShowNew} 
                        styles={styles}
                        colors={colors}
                        isDarkMode={isDarkMode}
                    />

                    <PasswordInput 
                        label="Confirmar Nueva Contraseña" 
                        value={confirmPassword} 
                        update={setConfirmPassword} 
                        show={showConfirm} 
                        toggle={setShowConfirm} 
                        styles={styles}
                        colors={colors}
                        isDarkMode={isDarkMode}
                    />

                    <TouchableOpacity 
                        style={[styles.button, loading && { opacity: 0.7 }]} 
                        onPress={handleChangePassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.buttonText}>Actualizar Contraseña</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const PasswordInput = ({ label, value, update, show, toggle, styles, colors, isDarkMode }) => (
    <View style={{ marginBottom: 15 }}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#333' : 'white', borderColor: colors.borderColor }]}>
            <TextInput
                style={[styles.input, { color: colors.textPrimary }]}
                value={value}
                onChangeText={update}
                placeholder={`Ingresa ${label.toLowerCase()}`}
                placeholderTextColor="#888"
                secureTextEntry={!show}
            />
            <TouchableOpacity onPress={() => toggle(!show)} style={{ padding: 10 }}>
                <Ionicons name={show ? "eye-off" : "eye"} size={24} color={colors.textSecondary} />
            </TouchableOpacity>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9' },
    header: { flexDirection: 'row', alignItems: 'center', padding: SIZES.padding, paddingTop: SIZES.padding * 2, backgroundColor: 'white', elevation: 2 },
    backButton: { marginRight: 15 },
    title: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
    content: { padding: 20 },
    infoBox: { flexDirection: 'row', backgroundColor: '#e8f5e9', padding: 15, borderRadius: 8, marginBottom: 25, alignItems: 'center' },
    infoText: { flex: 1, color: '#2e7d32', fontSize: 13, lineHeight: 18 },
    label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 5 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#ddd', overflow: 'hidden' },
    input: { flex: 1, padding: 12, fontSize: 16, color: '#333' },
    divider: { height: 1, backgroundColor: '#ddd', marginVertical: 20 },
    button: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});

export default ChangePasswordScreen;
