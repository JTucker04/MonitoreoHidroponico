import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../context/NotificationContext';
import { COLORS, SIZES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../context/ThemeContext';

import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';

const NotificationsScreen = () => {
    const { notifications, markAllAsRead, clearAll } = useNotifications();
    const navigation = useNavigation();
    const { colors, isDarkMode } = useTheme(); // Hook de tema

    // Marcar como leídas al entrar
    useEffect(() => {
        markAllAsRead();
    }, []);

    const renderItem = ({ item }) => {
        const date = new Date(item.timestamp);
        const timeStr = `${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`;
        
        let iconColor = COLORS.primary;

        const title = item.title || "";
        if (title.includes('Agua') || title.includes('Nivel')) { iconColor = COLORS.info; } // Azul
        else if (title.includes('Temperatura')) { iconColor = COLORS.danger; } // Rojo
        else if (title.includes('Humedad')) { iconColor = '#9C27B0'; } // Morado
        else if (title.includes('Conductividad') || title.includes('CE')) { iconColor = COLORS.warning; } // Amarillo
        else if (title.includes('pH')) { iconColor = COLORS.success; } // Verde

        // Color de tarjeta (leída/no leída) adaptado al tema
        const cardBg = colors.cardBg;
        const unreadBg = isDarkMode ? '#252525' : '#f9fbfd'; // Un poco más claro en dark si no leída

        return (
            <View style={[
                styles.card, 
                { backgroundColor: item.read ? cardBg : unreadBg },
                !item.read && { borderLeftColor: iconColor, borderLeftWidth: 4 }
            ]}>
                <View style={[styles.iconContainer, { backgroundColor: iconColor }]}>
                    <Ionicons name="notifications-outline" size={24} color="white" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                    <Text style={[styles.cardBody, { color: colors.textSecondary }]}>{item.body}</Text>
                    <Text style={styles.timestamp}>{timeStr}</Text>
                </View>
            </View>
        );
    };

    const containerStyle = { backgroundColor: colors.background };
    const headerStyle = { backgroundColor: colors.cardBg, borderBottomColor: colors.borderColor, paddingTop: SIZES.padding * 2 };
    const titleColor = { color: colors.textPrimary };

    return (
        <SafeAreaView style={[styles.container, containerStyle]} edges={['top', 'left', 'right']}>
            <View style={[styles.header, headerStyle]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={isDarkMode ? 'white' : COLORS.primary} />
                </TouchableOpacity>
                <Text style={[styles.title, titleColor]}>Notificaciones</Text>
                <TouchableOpacity onPress={clearAll}>
                    <Text style={styles.clearText}>Borrar</Text>
                </TouchableOpacity>
            </View>

            {notifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="notifications-off-outline" size={64} color={colors.textSecondary} />
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Sin notificaciones recientes</Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: SIZES.padding,
        paddingTop: SIZES.padding * 2,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: SIZES.h3,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    clearText: {
        color: COLORS.danger,
        fontWeight: 'bold',
    },
    listContent: {
        padding: SIZES.padding,
    },
    card: {
        backgroundColor: 'white',
        marginBottom: 10,
        padding: 15,
        borderRadius: SIZES.radius,
        flexDirection: 'row',
        elevation: 2,
    },
    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        backgroundColor: '#f9fbfd',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    textContainer: {
        flex: 1,
    },
    cardTitle: {
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    cardBody: {
        color: '#666',
        fontSize: 14,
        marginBottom: 5,
    },
    timestamp: {
        color: '#999',
        fontSize: 12,
        alignSelf: 'flex-end',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        marginTop: 10,
        color: '#999',
        fontSize: 16,
    }
});

export default NotificationsScreen;
