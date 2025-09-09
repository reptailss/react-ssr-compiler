"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HMRServer = void 0;
const ws_1 = require("ws");
class HMRServer {
    constructor(port) {
        this.wss = new ws_1.WebSocketServer({ port });
        console.log(`📡 HMR WebSocket running at ws://localhost:${port}`);
        this.wss.on('connection', (ws) => {
            console.log('🔌 Client connected to HMR');
        });
    }
    broadcast(message) {
        const data = JSON.stringify(message);
        for (const client of this.wss.clients) {
            if (client.readyState === client.OPEN) {
                client.send(data);
            }
        }
    }
}
exports.HMRServer = HMRServer;
//# sourceMappingURL=HMRServer.js.map