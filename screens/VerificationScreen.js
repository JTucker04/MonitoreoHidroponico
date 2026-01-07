import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { auth } from '../constants/firebaseConfig';

const VerificationScreen = ({ onVerified }) => {
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);

    // Revisa si el email ya fue verificado
    const checkVerification = async () => {
        setChecking(true);
        try {
            // Usamos la función del contexto para recargar y actualizar el estado global
            if (onVerified) {
                await onVerified();
            }
            
            // Verificamos directamente sobre la fuente de verdad tras la recarga
            if (auth.currentUser && auth.currentUser.emailVerified) {
                console.log("VerificationScreen: User verified!");
                // AppNavigator desmontará esta pantalla automáticamente al detectar el cambio de usuario
            } else {
                Alert.alert("Aviso", "Aún no se ha verificado el correo. Revisa tu bandeja de entrada.");
            }
        } catch (error) {
            console.error("Verification error:", error);
            Alert.alert("Error", "No se pudo verificar el estado. Intenta de nuevo.");
        } finally {
            setChecking(false);
        }
    };

    const [timer, setTimer] = useState(0);

    // Efecto para el contador regresivo
    React.useEffect(() => {
        let interval = null;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const resendEmail = async () => {
        if (timer > 0) return; // Prevenir clicks extra

        setLoading(true);
        try {
            auth.languageCode = 'es'; 
            await auth.currentUser.sendEmailVerification();
            Alert.alert("Enviado", "Se ha enviado un nuevo correo de verificación.");
            setTimer(60); // Iniciar cuenta regresiva de 60 segundos
        } catch (error) {
            console.error("Resend error:", error);
            if (error.code === 'auth/too-many-requests') {
                Alert.alert("Espera un momento", "Has solicitado muchos correos. El sistema te ha bloqueado temporalmente.");
            } else {
                Alert.alert("Error", "No se pudo enviar el correo: " + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        auth.signOut();
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>Verifica tu Correo 📧</Text>
                <Text style={styles.description}>
                    Hemos enviado un enlace de confirmación a:
                </Text>
                <Text style={styles.email}>{auth.currentUser?.email}</Text>
                <Text style={styles.instruction}>
                    Por favor revisa tu bandeja de entrada (y spam).
                </Text>

                <TouchableOpacity 
                    style={styles.primaryButton} 
                    onPress={checkVerification}
                    disabled={checking}
                >
                    {checking ? <ActivityIndicator color="white" /> : <Text style={styles.primaryButtonText}>Ya verifiqué mi correo</Text>}
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.secondaryButton, (loading || timer > 0) && { opacity: 0.6, borderColor: '#ccc' }]} 
                    onPress={resendEmail}
                    disabled={loading || timer > 0}
                >
                    {loading ? (
                        <ActivityIndicator color="#1a4d2e" />
                    ) : (
                        <Text style={[styles.secondaryButtonText, (timer > 0) && { color: '#888' }]}>
                            {timer > 0 ? `Reenviar en ${timer}s` : "Reenviar correo"}
                        </Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Cerrar Sesión / Cambiar Cuenta</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f4f7f6', // Mismo fondo que AuthScreen
        padding: 20,
    },
    card: {
        backgroundColor: 'white',
        padding: 30,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
        width: '100%',
        maxWidth: 400,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1a4d2e',
        marginBottom: 20,
    },
    description: {
        fontSize: 16,
        color: '#555',
        textAlign: 'center',
        marginBottom: 5,
    },
    email: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    instruction: {
        fontSize: 14,
        color: '#777',
        textAlign: 'center',
        marginBottom: 30,
    },
    primaryButton: {
        backgroundColor: '#4CAF50',
        width: '100%',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#1a4d2e',
        width: '100%',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
    },
    secondaryButtonText: {
        color: '#1a4d2e',
        fontSize: 16,
        fontWeight: 'bold',
    },
    logoutButton: {
        padding: 10,
    },
    logoutText: {
        color: '#f44336',
        fontSize: 14,
    }
});

export default VerificationScreen;
