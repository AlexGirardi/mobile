import {
    GameState,
    Player,
    createInitialGameState,
    createPlayer,
    Deck,
    Card,
    CinquilloRules,
    Suit,
    GameStatus,
    BotLogic
} from 'shared';

export class LocalGameService {
    private static instance: LocalGameService;
    private currentGame: GameState | null = null;
    private deck: Deck | null = null;
    private botTimeout: NodeJS.Timeout | null = null;
    private stateUpdateCallback: ((game: GameState) => void) | null = null;

    private constructor() { }

    public static getInstance(): LocalGameService {
        if (!LocalGameService.instance) {
            LocalGameService.instance = new LocalGameService();
        }
        return LocalGameService.instance;
    }

    public setOnStateChange(callback: (game: GameState) => void) {
        this.stateUpdateCallback = callback;
    }

    private emitState() {
        if (this.currentGame && this.stateUpdateCallback) {
            this.stateUpdateCallback({ ...this.currentGame });
        }
    }

    public createGame(playerId: string, playerName: string) {
        this.stopGame(true); // Ensure clean slate but KEEP the listener!
        const playerIds = [playerId, 'bot-1', 'bot-2', 'bot-3'];
        const players: Player[] = playerIds.map(id =>
            createPlayer(id, id.startsWith('bot-') ? `Bot ${id.split('-').pop()}` : playerName)
        );

        this.currentGame = createInitialGameState('local-game', players);
        this.deck = new Deck();
        this.deck.shuffle();

        const hands = this.deck.deal(players.length);
        players.forEach((player, index) => {
            player.hand = hands[index];
        });

        // Determine starter
        let starterIndex = 0;
        players.forEach((p, i) => {
            if (p.hand.some((c: Card) => c.suit === 'OROS' && c.value === 5)) {
                starterIndex = i;
            }
        });

        this.currentGame.currentTurn = starterIndex;
        this.currentGame.status = GameStatus.IN_PROGRESS;

        this.emitState();
        this.checkBotTurn();
    }

    public playCard(playerId: string, cardIndex: number) {
        if (!this.currentGame) return;

        const game = this.currentGame;
        const playerIndex = game.players.findIndex(p => p.id === playerId);

        if (playerIndex === -1 || game.currentTurn !== playerIndex) return;

        const player = game.players[playerIndex];
        const card = player.hand[cardIndex];

        // Validate move
        const boardMap = new Map<Suit, number[]>();
        (Object.keys(game.board) as Suit[]).forEach(suit => {
            boardMap.set(suit, game.board[suit as Suit]);
        });

        if (!CinquilloRules.canPlayCard(card, boardMap)) return;

        // Apply move
        if (!game.board[card.suit]) game.board[card.suit] = [];
        game.board[card.suit].push(card.value);
        game.board[card.suit].sort((a, b) => a - b);

        player.hand.splice(cardIndex, 1);

        // Check win
        if (player.hand.length === 0) {
            game.status = GameStatus.FINISHED;
            game.winnerId = playerId;
            this.emitState(); // Trigger UI update
            return;
        }

        // Next Turn
        game.currentTurn = (game.currentTurn + 1) % game.players.length;

        this.emitState();
        this.checkBotTurn();
    }

    public passTurn(playerId: string) {
        if (!this.currentGame) return;

        const game = this.currentGame;
        const playerIndex = game.players.findIndex(p => p.id === playerId);

        if (playerIndex === -1 || game.currentTurn !== playerIndex) return;

        // Validate (should double check if they really have no moves, but UI handles this mostly)
        // For local game, we trust the UI/User or add backend-like validation here logic if needed.

        game.currentTurn = (game.currentTurn + 1) % game.players.length;
        this.emitState();
        this.checkBotTurn();
    }

    private checkBotTurn() {
        if (!this.currentGame || this.currentGame.status !== GameStatus.IN_PROGRESS) return;

        const turnPlayer = this.currentGame.players[this.currentGame.currentTurn];
        if (turnPlayer.id.startsWith('bot-')) {
            // Delay for UX
            this.botTimeout = setTimeout(() => {
                this.botPlay();
            }, 1000);
        }
    }

    private botPlay() {
        if (!this.currentGame) return;
        const game = this.currentGame;
        const moveIndex = BotLogic.getBestMove(game, game.currentTurn);
        const botId = game.players[game.currentTurn].id;

        if (moveIndex !== null) {
            this.playCard(botId, moveIndex);
        } else {
            this.passTurn(botId);
        }
    }

    public stopGame(keepCallback = false) {
        if (this.botTimeout) clearTimeout(this.botTimeout);
        this.currentGame = null;
        if (!keepCallback) {
            this.stateUpdateCallback = null;
        }
    }
}

export const localGameService = LocalGameService.getInstance();
