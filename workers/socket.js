// Cloudflare Durable Objects for Socket.IO-like functionality
// This implements real-time chat using Durable Objects

export class ChatRoom {
  constructor(state) {
    this.state = state;
    this.sessions = new Map();
    this.messages = [];
    
    this.state.blockConcurrencyWhile(async () => {
      const stored = await this.state.storage.get('messages');
      if (stored) {
        this.messages = stored;
      }
    });
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.handleSession(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async handleSession(ws) {
    ws.accept();

    ws.addEventListener('message', async (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'join':
            this.sessions.set(ws, data.userId);
            // Send recent messages
            ws.send(JSON.stringify({
              type: 'messages',
              messages: this.messages.slice(-50)
            }));
            break;

          case 'message':
            const message = {
              id: crypto.randomUUID(),
              conversationId: data.conversationId,
              senderId: data.senderId,
              receiverId: data.receiverId,
              message: data.message,
              messageType: 'text',
              createdAt: new Date().toISOString()
            };

            this.messages.push(message);
            if (this.messages.length > 100) {
              this.messages = this.messages.slice(-100);
            }

            // Broadcast to all sessions in this conversation
            const broadcast = JSON.stringify({
              type: 'new_message',
              ...message
            });

            this.sessions.forEach((userId, session) => {
              if (session !== ws && (
                userId === data.receiverId || 
                userId === data.senderId
              )) {
                session.send(broadcast);
              }
            });

            // Persist
            await this.state.storage.put('messages', this.messages);

            // Send confirmation
            ws.send(JSON.stringify({
              type: 'message_sent',
              messageId: message.id
            }));
            break;

          case 'typing':
            const typingMsg = JSON.stringify({
              type: 'user_typing',
              userId: data.userId,
              isTyping: data.isTyping
            });

            this.sessions.forEach((userId, session) => {
              if (session !== ws && userId === data.receiverId) {
                session.send(typingMsg);
              }
            });
            break;
        }
      } catch (error) {
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Error processing message'
        }));
      }
    });

    ws.addEventListener('close', () => {
      this.sessions.delete(ws);
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const id = env.CHAT_ROOM.idFromName(url.pathname.split('/')[2] || 'default');
    const obj = env.CHAT_ROOM.get(id);
    return obj.fetch(request);
  }
};

