import {WebSocketServer} from 'ws'

export class HMRServer {
    private readonly wss: WebSocketServer
    
    constructor(port: number) {
        this.wss = new WebSocketServer({port})
        console.log(`📡 HMR WebSocket running at ws://localhost:${port}`)
        
        this.wss.on('connection', (ws) => {
            console.log('🔌 Client connected to HMR')
        })
    }
    
    public broadcast(message: any): void {
        const data = JSON.stringify(message)
        for (const client of this.wss.clients) {
            if (client.readyState === client.OPEN) {
                client.send(data)
            }
        }
    }
}
