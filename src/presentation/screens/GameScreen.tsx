import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Button, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../../application/store';
import { Suit, CinquilloRules } from 'shared';
import { SafeAreaView } from 'react-native-safe-area-context';
import { socketClient } from '../../infrastructure/socket';
import { getCardAsset } from '../components/CardAssets';



export const GameScreen = () => {
    const gameState = useStore(state => state.gameState);
    const playCard = useStore(state => state.playCard);
    const player = useStore(state => state.player);
    const passTurn = useStore(state => state.passTurn);
    const leaveGame = useStore(state => state.leaveGame);
    
    const [showGameOver, setShowGameOver] = React.useState(false);
    const navigation = useNavigation();

    // Use the stored player ID, or fallback to socket ID if needed, but store should be source of truth
    const myId = player?.id || socketClient.socket.id;

    // Derived state - safely compute
    const me = gameState?.players?.find(p => p.id === myId);
    const isMyTurn = gameState ? gameState.players[gameState.currentTurn].id === myId : false;

    React.useEffect(() => {
        if (gameState?.status === 'FINISHED') {
            setShowGameOver(true);
        }
    }, [gameState?.status]);

    // Ensure cleanup (reset state) when user leaves screen (e.g. swipes back)
    React.useEffect(() => {
        return () => {
            leaveGame();
        };
    }, [leaveGame]);

    const handleBackToLobby = () => {
        setShowGameOver(false);
        leaveGame();
        navigation.goBack();
    };

    // Calculate playable cards to enable/disable touch or show Pass
    const playableCards = useMemo(() => {
        if (!gameState || !me || !isMyTurn) return [];
        const boardMap = new Map<Suit, number[]>();
        (Object.keys(gameState.board) as Suit[]).forEach(suit => {
            boardMap.set(suit, gameState.board[suit as Suit]);
        });
        return CinquilloRules.getPlayableCards(me.hand, boardMap);
    }, [gameState, me, isMyTurn]);

    // Loading check AFTER hooks
    if (!gameState) return <Text>Loading Game...</Text>;

    const canPlay = playableCards.length > 0;

    // Helper to render a row of cards for a suit
    const renderSuitRow = (suit: Suit, values: number[]) => {
        return (
            <View key={suit} style={styles.suitRow}>
                {/* <Text style={styles.suitLabel}>{suit}</Text> */}
                <Image source={getCardAsset(suit, 1)} style={styles.suitIcon} resizeMode="contain" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {values.sort((a, b) => a - b).map(val => (
                        <View key={val} style={styles.playedCardWrapper}>
                            <Image
                                source={getCardAsset(suit, val)}
                                style={styles.playedCardImage}
                                resizeMode="contain"
                            />
                        </View>
                    ))}
                </ScrollView>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.header}>Room: {gameState.id}</Text>
            <Text style={[styles.turnIndicator, isMyTurn ? styles.myTurn : null]}>
                {isMyTurn ? "IT'S YOUR TURN!" : `Turn: ${gameState.players[gameState.currentTurn].name}`}
            </Text>

            {/* Game Over Modal */}
            {showGameOver && (
                <View style={styles.gameOverOverlay}>
                    <View style={styles.gameOverBox}>
                        <Text style={styles.gameOverTitle}>GAME OVER</Text>
                        <Text style={styles.gameOverText}>
                            Winner: {gameState.players.find(p => p.id === gameState.winnerId)?.name || 'Unknown'}
                        </Text>
                        <Button title="Back to Lobby" onPress={handleBackToLobby} />
                    </View>
                </View>
            )}

            {isMyTurn && !canPlay && !showGameOver && (
                <View style={styles.passContainer}>
                    <Text style={styles.passText}>No playable cards!</Text>
                    <Button title="PASS TURN" onPress={passTurn} color="#d9534f" />
                </View>
            )}

            <View style={styles.board}>
                {Object.keys(gameState.board).map((suit) =>
                    renderSuitRow(suit as Suit, gameState.board[suit as Suit])
                )}
            </View>

            {/* Only show hand if game is active AND player has cards */}
            {(!showGameOver && me?.hand && me.hand.length > 0) && (
                <View style={styles.handContainer}>
                    <Text style={styles.handLabel}>Your Hand:</Text>
                    <ScrollView horizontal contentContainerStyle={styles.handScroll}>
                        {me.hand.map((card, index) => {
                            // Check if this specific card is playable
                            const isPlayable = isMyTurn && CinquilloRules.canPlayCard(card, (() => {
                                const boardMap = new Map<Suit, number[]>();
                                (Object.keys(gameState.board) as Suit[]).forEach(suit => {
                                    boardMap.set(suit, gameState.board[suit as Suit]);
                                });
                                return boardMap;
                            })());

                            return (
                                <TouchableOpacity
                                    key={`${card.suit}-${card.value}`}
                                    style={[styles.card, !isMyTurn && styles.cardDisabled, isPlayable && styles.cardPlayable]}
                                    onPress={() => isMyTurn && playCard(index)}
                                    disabled={!isMyTurn}
                                >
                                    <Image
                                        source={getCardAsset(card.suit, card.value)}
                                        style={styles.cardImage}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1a472a' },
    header: { color: 'white', textAlign: 'center', padding: 5 },
    turnIndicator: { backgroundColor: '#333', color: 'white', padding: 10, textAlign: 'center', fontWeight: 'bold' },
    myTurn: { backgroundColor: '#d4af37', color: 'black' },
    board: { flex: 1, padding: 10 },
    suitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5, height: 70, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 5, paddingLeft: 5 },
    suitIcon: { width: 30, height: 30, marginRight: 5, opacity: 0.8 },
    playedCardWrapper: { width: 45, height: 65, marginHorizontal: 2, justifyContent: 'center', alignItems: 'center' },
    playedCardImage: { width: '100%', height: '100%' },

    handContainer: { height: 140, backgroundColor: '#222', padding: 5 },
    handLabel: { color: 'white', marginBottom: 5, marginLeft: 5 },
    handScroll: { alignItems: 'center', paddingRight: 20 },

    card: { width: 70, height: 105, margin: 4, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 2 },
    cardDisabled: { opacity: 0.5 },
    cardPlayable: { borderColor: '#ffd700', borderWidth: 2, borderRadius: 5, transform: [{ scale: 1.05 }] },
    cardImage: { width: '100%', height: '100%', borderRadius: 5 },

    passContainer: { padding: 10, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    passText: { color: 'white', fontWeight: 'bold', marginBottom: 5 },

    gameOverOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center', alignItems: 'center', zIndex: 100
    },
    gameOverBox: {
        backgroundColor: 'white', padding: 20, borderRadius: 10, alignItems: 'center', elevation: 5
    },
    gameOverTitle: {
        fontSize: 24, fontWeight: 'bold', marginBottom: 10, color: '#333'
    },
    gameOverText: {
        fontSize: 18, marginBottom: 20, color: '#555'
    }
});
