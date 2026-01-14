import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, TextInput, Alert } from 'react-native';
import { useStore } from '../../application/store';
import { useNavigation } from '@react-navigation/native';
import { socketClient } from '../../infrastructure/socket';

type ViewState = 'HOME' | 'JOIN_PRIVATE' | 'LOBBY';

export const LobbyScreen = () => {
    const joinLobby = useStore(state => state.joinLobby);
    const isInLobby = useStore(state => state.isInLobby);
    const gameState = useStore(state => state.gameState);
    const player = useStore(state => state.player);
    const navigation = useNavigation<any>();

    const [view, setView] = useState<ViewState>('HOME');
    const [lobbyCode, setLobbyCode] = useState('');
    const [inputCode, setInputCode] = useState('');
    const [lobbyPlayers, setLobbyPlayers] = useState<string[]>([]);
    const [maxPlayers, setMaxPlayers] = useState(4);

    useEffect(() => {
        if (gameState) {
            navigation.replace('Game');
        }
    }, [gameState, navigation]);

    // Socket listeners for Private Lobby
    useEffect(() => {
        const socket = socketClient.socket;

        const onPrivateLobbyCreated = (data: { code: string }) => {
            setLobbyCode(data.code);
            setLobbyPlayers([player?.name || 'You']);
            setView('LOBBY');
        };

        const onLobbyUpdated = (data: { players: string[], maxPlayers: number }) => {
            setLobbyPlayers(data.players);
            setMaxPlayers(data.maxPlayers);
            // If we are in HOME or JOIN_PRIVATE but receive update, move to LOBBY (e.g. joined successfully)
            setView('LOBBY');
        };

        const onLobbyError = (data: { message: string }) => {
            Alert.alert('Error', data.message);
        };

        socket.on('privateLobbyCreated', onPrivateLobbyCreated);
        socket.on('lobbyUpdated', onLobbyUpdated);
        socket.on('lobbyError', onLobbyError);

        return () => {
            socket.off('privateLobbyCreated', onPrivateLobbyCreated);
            socket.off('lobbyUpdated', onLobbyUpdated);
            socket.off('lobbyError', onLobbyError);
        };
    }, [player]);

    const handleCreatePrivate = () => {
        if (!player) return;
        socketClient.connect();
        socketClient.socket.emit('createPrivateLobby', { name: player.name });
    };

    const handleJoinPrivate = () => {
        if (!player || !inputCode) return;
        socketClient.connect();
        socketClient.socket.emit('joinPrivateLobby', { code: inputCode, name: player.name });
    };

    // Render Logic
    if (view === 'LOBBY' || isInLobby) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Lobby</Text>
                {lobbyCode ? <Text style={styles.code}>Code: {lobbyCode}</Text> : null}
                
                <Text style={styles.subtitle}>Players ({lobbyPlayers.length}/{maxPlayers}):</Text>
                {lobbyPlayers.map((p, i) => (
                    <Text key={i} style={styles.playerItem}>{p}</Text>
                ))}
                
                <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
                <Text style={styles.hint}>Waiting for players to join...</Text>
                
                <Button title="Cancel" onPress={() => {
                     // TODO: Leave lobby logic
                     setView('HOME');
                     // If standard lobby, use store logic?
                }} color="red" />
            </View>
        );
    }

    if (view === 'JOIN_PRIVATE') {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Join Private Game</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="Enter Lobby Code" 
                    value={inputCode}
                    onChangeText={text => setInputCode(text.toUpperCase())}
                    maxLength={6}
                />
                <Button title="Join" onPress={handleJoinPrivate} />
                <View style={{ marginTop: 10 }}>
                    <Button title="Back" onPress={() => setView('HOME')} color="gray" />
                </View>
            </View>
        );
    }

    // HOME View
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Choose Game Mode</Text>

            <View style={styles.buttonContainer}>
                <Button title="Quick Play (Matchmaking)" onPress={() => joinLobby('MULTIPLAYER')} />
            </View>

            <View style={styles.buttonContainer}>
                 <Button title="Create Private Game" onPress={handleCreatePrivate} color="#841584" />
            </View>

            <View style={styles.buttonContainer}>
                 <Button title="Join Private Game" onPress={() => setView('JOIN_PRIVATE')} color="#841584" />
            </View>

            <View style={styles.buttonContainer}>
                <Button title="Play vs CPU (Offline)" onPress={() => joinLobby('SINGLE_PLAYER')} color="green" />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    status: { fontSize: 18, marginBottom: 20 },
    hint: { marginTop: 20, color: '#666' },
    buttonContainer: { width: '100%', marginVertical: 10, maxWidth: 300 },
    input: { borderWidth: 1, padding: 10, borderRadius: 5, marginBottom: 20, width: '80%', textAlign: 'center', fontSize: 18 },
    code: { fontSize: 32, fontWeight: 'bold', color: '#841584', marginVertical: 20 },
    subtitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
    playerItem: { fontSize: 16, marginVertical: 5 },
});
