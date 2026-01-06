import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const GradientCard = ({ 
    children, 
    colors = COLORS.gradPrimary, 
    style, 
    start = { x: 0, y: 0 }, 
    end = { x: 1, y: 1 } 
}) => {
    return (
        <LinearGradient
            colors={colors}
            start={start}
            end={end}
            style={[styles.card, style]}
        >
            {children}
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: SIZES.radius,
        padding: SIZES.padding,
        marginBottom: SIZES.base * 2,
        ...SHADOWS.medium,
        
        // Flexbox defaults for content
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default GradientCard;
