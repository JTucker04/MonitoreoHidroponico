import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { useAuth } from '../context/AuthContext';
import DelayedMaskPasswordInput from '../components/DelayedMaskPasswordInput';

const ChangePasswordScreen = ({ navigation }) => {
    const { user } = useAuth();
    
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // Visibility toggles
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);

    const reauthenticate = async (currentPass) => {
        const cred = firebase.auth.EmailAuthProvider.credential(user.email, currentPass);
        return user.reauthenticateWithCredential(cred);
    };

    const handleChangePassword = async () => {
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
            // 1. Re-autenticar (Seguridad requerida por Firebase para ops sensibles)
            await reauthenticate(currentPassword);

            // 2. Actualizar contraseña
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

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
        >
            <ScrollView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Cambiar Contraseña</Text>
                </View>

                <View style={styles.content}>
                    <View style={styles.infoBox}>
                        <Ionicons name="shield-checkmark" size={24} color={COLORS.primary} style={{ marginRight: 10 }} />
                        <Text style={styles.infoText}>
                            Por seguridad, necesitamos verificar tu contraseña actual antes de realizar cambios.
                        </Text>
                    </View>

                    <PasswordInput 
                        label="Contraseña Actual" 
                        value={currentPassword} 
                        update={setCurrentPassword} 
                        show={showCurrent} 
                        toggle={setShowCurrent} 
                        styles={styles} // Pass styles as prop
                    />

                    <View style={styles.divider} />

                    <PasswordInput 
                        label="Nueva Contraseña" 
                        value={newPassword} 
                        update={setNewPassword} 
                        show={showNew} 
                        toggle={setShowNew} 
                        styles={styles} // Pass styles as prop
                    />

                    <PasswordInput 
                        label="Confirmar Nueva Contraseña" 
                        value={confirmPassword} 
                        update={setConfirmPassword} 
                        show={showConfirm} 
                        toggle={setShowConfirm} 
                        styles={styles} // Pass styles as prop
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

const PasswordInput = ({ label, value, update, show, toggle, styles }) => (
    <View style={{ marginBottom: 15 }}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.inputContainer}>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={update}
                placeholder={`Ingresa ${label.toLowerCase()}`}
                secureTextEntry={!show}
            />
            <TouchableOpacity onPress={() => toggle(!show)} style={{ padding: 10 }}>
                <Ionicons name={show ? "eye-off" : "eye"} size={24} color="#666" />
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
