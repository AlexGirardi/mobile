import io, { Socket } from 'socket.io-client';

// For Android Emulator, use 10.0.2.2. For physical device, use your PC's LAN IP or ngrok URL.
// We identified your IP as 192.168.1.128
export const SOCKET_URL = 'https://esteban-intermaxillary-lavenia.ngrok-free.dev';


class WebSocketClient {
    private static instance: WebSocketClient;
    public socket: Socket;

    private constructor() {
        this.socket = io(SOCKET_URL, {
            transports: ['websocket'],
            autoConnect: false,
        });
    }

    public static getInstance(): WebSocketClient {
        if (!WebSocketClient.instance) {
            WebSocketClient.instance = new WebSocketClient();
        }
        return WebSocketClient.instance;
    }

    public connect() {
        if (!this.socket.connected) {
            this.socket.connect();
        }
    }

    public disconnect() {
        if (this.socket.connected) {
            this.socket.disconnect();
        }
    }
}

export const socketClient = WebSocketClient.getInstance();
