import { create } from 'zustand';
import { GameState, Player } from 'shared';
import { socketClient } from '../infrastructure/socket';
import { localGameService } from './LocalGameService';

interface AppState {
    player: { id: string; name: string } | null;
    gameState: GameState | null;
    isInLobby: boolean;
    isLocal: boolean;

    setPlayerName: (name: string) => void;
    joinLobby: (mode?: 'MULTIPLAYER' | 'SINGLE_PLAYER') => void;
    playCard: (cardIndex: number) => void;
    passTurn: () => void;
    setGameState: (game: GameState) => void;
    leaveGame: () => void;

    // Socket event handlers (actions called by listeners)
    onGameStarted: (data: { roomId: string, players: Player[] }) => void;
    onGameStateUpdated: (game: GameState) => void;
}

export const useStore = create<AppState>((set, get) => ({
    player: null,
    gameState: null,
    isInLobby: false,
    isLocal: false,

    setPlayerName: (name: string) => {
        set({ player: { id: socketClient.socket.id || `local-${Date.now()}`, name } });
    },

    setGameState: (game: GameState) => {
        set({ gameState: game });
    },

    joinLobby: (mode: 'MULTIPLAYER' | 'SINGLE_PLAYER' = 'MULTIPLAYER') => {
        let { player } = get();
        
        // Auto-create player for Single Player if missing
        if (!player && mode === 'SINGLE_PLAYER') {
            const newPlayer = { id: `local-${Date.now()}`, name: 'Player' };
            set({ player: newPlayer });
            player = newPlayer;
        }

        if (player) {
            console.log('[Mobile] Joining lobby with mode:', mode);

            if (mode === 'SINGLE_PLAYER') {
                set({ isLocal: true, isInLobby: false });
                
                // Init local game service
                localGameService.setOnStateChange((game) => {
                    get().setGameState(game);
                });
                
                localGameService.createGame(player.id, player.name);
            } else {
                set({ isLocal: false });
                socketClient.connect();
                socketClient.socket.emit('joinLobby', { name: player.name, mode });
                set({ isInLobby: true });
            }
        }
    },

    playCard: (cardIndex: number) => {
        const { gameState, isLocal, player } = get();
        if (gameState) {
            if (isLocal) {
                // Determine my ID from the game state (I am the non-bot player? Or stored player.id)
                // In local mode, we should ensure accessing with correct ID.
                const myId = player?.id || 'me';
                localGameService.playCard(myId, cardIndex);
            } else {
                socketClient.socket.emit('playCard', { roomId: gameState.id, cardIndex });
            }
        }
    },

    passTurn: () => {
        const { gameState, isLocal, player } = get();
        if (gameState) {
            if (isLocal) {
                const myId = player?.id || 'me';
                localGameService.passTurn(myId);
            } else {
                socketClient.socket.emit('passTurn', { roomId: gameState.id });
            }
        }
    },

    leaveGame: () => {
        const { isLocal } = get();
        if (isLocal) {
            localGameService.stopGame();
        }
        set({ gameState: null, isInLobby: false, isLocal: false });
    },

    onGameStarted: ({ roomId, players }) => {
        console.log('Game Started!', roomId);
    },

    onGameStateUpdated: (game: GameState) => {
        set({ gameState: game });
    },
}));

// Initialize socket listeners
socketClient.socket.on('connect', () => {
    console.log('Connected to server');
    // If we reconnect inside a lobby, maybe re-join?
});

socketClient.socket.on('gameStarted', (data) => {
    useStore.getState().onGameStarted(data);
});

socketClient.socket.on('gameStateUpdated', (game: GameState) => {
    useStore.getState().onGameStateUpdated(game);
});
