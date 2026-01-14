import React, { useState } from 'react';
import { Text, TextInput, Button, StyleSheet } from 'react-native';
import { useStore } from '../../application/store';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const LoginScreen = () => {
    const [name, setName] = useState('');
    const setPlayerName = useStore(state => state.setPlayerName);
    const navigation = useNavigation<any>();

    const handleJoin = () => {
        if (name.trim()) {
            setPlayerName(name);
            navigation.navigate('Lobby');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Cinquillo Mobile</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your name"
                value={name}
                onChangeText={setName}
            />
            <Button title="Enter Lobby" onPress={handleJoin} />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    input: { borderWidth: 1, padding: 10, borderRadius: 5, marginBottom: 20 },
});
