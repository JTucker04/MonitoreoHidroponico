import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../constants/firebaseConfig'; // Importamos el objeto auth compat
import DelayedMaskPasswordInput from '../components/DelayedMaskPasswordInput';
import { useTheme } from '../context/ThemeContext';

// Función para traducir códigos de error de Firebase a mensajes amigables
const handleFirebaseError = (error) => {
    // 1. Log del error en consola (para depuración)
    console.error("Firebase Auth Error:", error.code, error.message);

    switch (error.code) {
        case 'auth/invalid-credential': 
            // Este código consolida errores como 'wrong-password' y 'user-not-found'.
            return 'Correo electrónico o contraseña incorrectos.';
        case 'auth/invalid-email':
            return 'El formato del correo electrónico es inválido.';
        case 'auth/email-already-in-use':
            return 'El correo electrónico ya está registrado.';
        case 'auth/weak-password':
            return 'La contraseña debe tener al menos 6 caracteres.';
        case 'auth/user-not-found':
            return 'No existe una cuenta con este correo.';
        default:
            return `Error (${error.code}): Ocurrió un error desconocido.`;
    }
};

import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';

const AuthScreen = () => {
    const { colors, isDarkMode } = useTheme(); // Theme Hook
    
    // ... state ...
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLogin, setIsLogin] = useState(true); 
    const [isResetPassword, setIsResetPassword] = useState(false);

    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Dynamic Styles
    const dynamicInputStyle = {
        backgroundColor: isDarkMode ? '#2A2A2A' : '#ffffff',
        color: colors.textPrimary,
        borderColor: colors.borderColor
    };
    const placeholderColor = isDarkMode ? '#888' : '#888';

    const handleAuth = async () => {
        // ... (Keep existing logic unchanged)
        setErrorMessage(''); // Limpiar errores anteriores
        setLoading(true);

        if (!email || !password) {
            setErrorMessage("Por favor, ingresa correo y contraseña.");
            setLoading(false);
            return;
        }

        try {
            if (isLogin) {
                console.log("AuthScreen: Attempting login with", email);
                if (!auth) throw new Error("Auth object is undefined");
                
                await auth.signInWithEmailAndPassword(email, password);
                
            } else {
                const userCredential = await auth.createUserWithEmailAndPassword(email, password);
                
                auth.languageCode = 'es'; 
                await userCredential.user.sendEmailVerification();
                
                Alert.alert("Verificación enviada", "Por favor revisa tu correo para activar tu cuenta.");
            }
        } catch (error) {
            const friendlyMessage = handleFirebaseError(error);
            setErrorMessage(friendlyMessage);
            
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordReset = async () => {
        // ... (Keep existing logic unchanged)
        setErrorMessage('');
        setLoading(true);

        if (!email) {
            setErrorMessage("Por favor, ingresa tu correo electrónico.");
            setLoading(false);
            return;
        }

        try {
            auth.languageCode = 'es'; 
            await auth.sendPasswordResetEmail(email);
            Alert.alert("Correo enviado", "Revisa tu bandeja de entrada para restablecer tu contraseña.");
            setIsResetPassword(false);
            setIsLogin(true);
        } catch (error) {
            const friendlyMessage = handleFirebaseError(error);
            setErrorMessage(friendlyMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: colors.background}} edges={['top', 'left', 'right']}>
            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === "ios" ? "height" : "height"}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView contentContainerStyle={[styles.authContainer, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Ceibos Renacer 🌱</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Monitoreo Hidropónico</Text>
                </View>

                <View style={[styles.formCard, { backgroundColor: colors.cardBg, shadowColor: isDarkMode ? "#000" : "#000" }]}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                        {isResetPassword ? 'Recuperar Contraseña' : (isLogin ? 'Iniciar Sesión' : 'Crear Cuenta')}
                    </Text>
                    
                    <TextInput
                        style={[styles.input, dynamicInputStyle]}
                        placeholder="Correo electrónico"
                        placeholderTextColor={placeholderColor}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    
                    {!isResetPassword && (
                        <View style={[styles.inputContainer, {borderWidth:0, padding:0, backgroundColor:'transparent'}]}>
                            <View style={{flex: 1}}>
                                <DelayedMaskPasswordInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Contraseña"
                                    // Passing styles merging base styles with dynamic overrides
                                    styles={{
                                        inputContainer: { ...styles.passwordContainer, ...dynamicInputStyle }, 
                                        input: { ...styles.passwordInput, color: colors.textPrimary },
                                    }}
                                    noLabel 
                                />
                            </View>
                        </View>
                    )}

                    {/* Mostrar el mensaje de error aquí */}
                    {errorMessage ? (
                        <Text style={styles.errorText}>{errorMessage}</Text>
                    ) : null}
                    
                    <TouchableOpacity 
                        style={styles.button} 
                        onPress={isResetPassword ? handlePasswordReset : handleAuth}
                        disabled={loading} 
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.buttonText}>
                                {isResetPassword ? 'Enviar instrucciones' : (isLogin ? 'Acceder' : 'Registrarse')}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Google Sign-In Removed as per request */}

                    {!isResetPassword && isLogin && (
                        <TouchableOpacity 
                            onPress={() => { setIsResetPassword(true); setErrorMessage(''); }}
                            style={styles.forgotPasswordLink}
                        >
                            <Text style={[styles.forgotPasswordText, { color: colors.textSecondary }]}>¿Olvidaste tu contraseña?</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity 
                            onPress={() => { 
                                if (isResetPassword) {
                                    setIsResetPassword(false);
                                } else {
                                    setIsLogin(!isLogin);
                                    setEmail('');
                                    setPassword('');
                                }
                                setErrorMessage(''); 
                            }} 
                            style={styles.switchLink}
                            disabled={loading}
                        >
                            <Text style={styles.switchLinkText}>
                                {isResetPassword 
                                    ? "Volver al inicio de sesión" 
                                    : (isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia Sesión")}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    authContainer: {
        flexGrow: 1, 
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f4f7f6',
        padding: 20,
    },
    header: {
        marginBottom: 40,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a4d2e',
    },
    headerSubtitle: {
        color: '#666',
    },
    formCard: {
        backgroundColor: 'white',
        padding: 30,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
        width: '100%',
        maxWidth: 400,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a4d2e',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        padding: 12,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        color: '#333', // Fixes invisible text issue
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingRight: 10, // Space for icon
    },
    passwordInput: {
        flex: 1,
        padding: 12,
        color: '#333', // Ensure visible text
    },
    // --- ESTILO DE ERROR ---
    errorText: {
        color: '#f44336', 
        textAlign: 'center',
        marginBottom: 10,
        fontWeight: 'bold',
    },
    button: {
        width: '100%',
        padding: 12,
        backgroundColor: '#4CAF50',
        borderRadius: 4,
        marginTop: 15,
        alignItems: 'center',
        minHeight: 45, // Asegura que el botón no se encoja al mostrar el spinner
        justifyContent: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    switchLink: {
        marginTop: 20,
        alignItems: 'center',
    },
    switchLinkText: {
        color: '#2196f3',
        fontSize: 14,
    },
    googleButton: {
        width: '100%',
        padding: 12,
        backgroundColor: '#DB4437', // Google Red
        borderRadius: 4,
        marginTop: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    googleButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 5,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#ccc',
    },
    dividerText: {
        marginHorizontal: 10,
        color: '#666',
        fontSize: 14,
    },
    forgotPasswordLink: {
        marginTop: 15,
        alignItems: 'center',
    },
    forgotPasswordText: {
        color: '#666',
        fontSize: 14,
        textDecorationLine: 'underline',
    },
});

export default AuthScreen;