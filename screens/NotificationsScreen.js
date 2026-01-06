import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../context/NotificationContext';
import { COLORS, SIZES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

const NotificationsScreen = () => {
    const { notifications, markAllAsRead, clearAll } = useNotifications();
    const navigation = useNavigation();

    // Marcar como leídas al entrar
    useEffect(() => {
        markAllAsRead();
    }, []);

    const renderItem = ({ item }) => {
        const date = new Date(item.timestamp);
        const timeStr = `${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`;
        
        let iconName = 'notifications';
        let iconColor = COLORS.primary;

        if (item.title.includes('Agua')) { iconName = 'water'; iconColor = COLORS.info; }
        if (item.title.includes('pH')) { iconName = 'flask'; iconColor = COLORS.warning; }

        return (
            <View style={[styles.card, !item.read && styles.unreadCard]}>
                <View style={[styles.iconContainer, { backgroundColor: iconColor }]}>
                    <Ionicons name={iconName} size={24} color="white" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardBody}>{item.body}</Text>
                    <Text style={styles.timestamp}>{timeStr}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.title}>Notificaciones</Text>
                <TouchableOpacity onPress={clearAll}>
                    <Text style={styles.clearText}>Borrar</Text>
                </TouchableOpacity>
            </View>

            {notifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="notifications-off-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>Sin notificaciones recientes</Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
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
