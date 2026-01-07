import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const DelayedMaskPasswordInput = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    styles: propStyles,
    noLabel = false
}) => {
    const [isVisible, setIsVisible] = useState(false); // Eye toggle
    const [displayValue, setDisplayValue] = useState('');
    const [lastCharIndex, setLastCharIndex] = useState(-1);
    const timeoutRef = useRef(null);

    // Sync display value when 'value' prop changes externally or visibility changes
    useEffect(() => {
        if (isVisible) {
            setDisplayValue(value);
            setLastCharIndex(-1);
            return;
        }

        // Construct masked string based on value length and lastCharIndex
        let newDisplay = '';
        for (let i = 0; i < value.length; i++) {
            if (i === lastCharIndex) {
                newDisplay += value[i];
            } else {
                newDisplay += '•'; // Bullet character
            }
        }
        setDisplayValue(newDisplay);
    }, [value, isVisible, lastCharIndex]);

    const handleChange = (text) => {
        // logic to handle text changes
        // 'text' contains the masked value as currently in input (bullets + new chars)
        
        // Strategy: Detect diff between 'displayValue' and 'text' to update proper 'value'
        
        // Simple case: Append at end
        if (text.length > value.length) {
            // Assume the new character is at the end or where the difference is
            // For simplicity in this non-native implementation, we support appending efficiently
            const char = text.slice(-1);
            onChangeText(value + char);

            // Trigger peek for the new last character
            if (!isVisible) {
                setLastCharIndex(value.length); // Index of new char
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
                timeoutRef.current = setTimeout(() => {
                    setLastCharIndex(-1);
                }, 1500); // 1.5s visibility
            }
        } 
        // Simple case: Delete from end
        else if (text.length < value.length) {
             const diff = value.length - text.length;
             onChangeText(value.slice(0, -diff));
        }
        // Case: Whole replacement (e.g. autofill or clear) -> not fully supported in this simple mask logic 
        // but if length 0, clear it.
        else if (text.length === 0) {
            onChangeText('');
        }
        
        // Note: This naive implementation struggles with cursor in middle. 
        // But for a password field, users typically type sequentially or delete from end.
    };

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
                    value={displayValue}
                    onChangeText={handleChange}
                    placeholder={placeholder}
                    placeholderTextColor="#888"
                    autoCapitalize="none"
                    // Important: disable auto-correct/complete to avoid interference with bullets
                    autoCorrect={false}
                    spellCheck={false}
                />
                <TouchableOpacity onPress={() => setIsVisible(!isVisible)} style={{ padding: 10 }}>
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
