const WebSocket = require('ws');
const bedrock = require('bedrock-protocol');

const WS_PORT = 8080;
const wss = new WebSocket.Server({ port: WS_PORT });

console.log(`[BedrockRelay] Listening on ws://localhost:${WS_PORT}`);

wss.on('connection', (ws) => {
  console.log('[BedrockRelay] Browser client connected');
  let mcClient = null;

  const sendJson = (obj) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  };

  ws.on('message', async (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    // 1. Live RakNet Server Ping
    if (msg.type === 'ping') {
      const host = msg.host || 'geo.hivebedrock.network';
      const port = Number(msg.port) || 19132;
      const start = Date.now();
      try {
        const res = await bedrock.ping({ host, port });
        sendJson({
          type: 'pong',
          host,
          port,
          latency: Date.now() - start,
          motd: res.motd,
          playersOnline: res.playersOnline,
          playersMax: res.playersMax,
          version: res.version
        });
      } catch (err) {
        sendJson({ type: 'error', message: `Ping failed: ${err.message}` });
      }
      return;
    }

    // 2. Connect to Bedrock Server with Microsoft/Xbox Live Auth
    if (msg.type === 'connect') {
      if (mcClient) {
        try { mcClient.close(); } catch {}
      }

      const host = msg.host || 'geo.hivebedrock.network';
      const port = Number(msg.port) || 19132;
      const username = msg.username || 'BedrockPlayer';

      sendJson({ type: 'status', message: `Dialing ${host}:${port}...` });

      try {
        mcClient = bedrock.createClient({
          host,
          port,
          username,
          offline: Boolean(msg.offline),
          onMsaCode: (data) => {
            console.log(`[XboxAuth] Open ${data.verification_uri} and enter code: ${data.user_code}`);
            sendJson({
              type: 'msa_code',
              uri: data.verification_uri,
              code: data.user_code,
              message: `Sign in at ${data.verification_uri} with code ${data.user_code}`
            });
          }
        });

        mcClient.on('join', () => {
          console.log(`[BedrockRelay] Authenticated & joined ${host}`);
          sendJson({ type: 'joined', host, port });
        });

        mcClient.on('spawn', () => {
          sendJson({ type: 'spawned' });
        });

        mcClient.on('text', (packet) => {
          sendJson({
            type: 'chat',
            sender: packet.source_name || 'Server',
            message: packet.message
          });
        });

        mcClient.on('disconnect', (packet) => {
          sendJson({ type: 'disconnected', reason: packet.message || 'Disconnected by server' });
        });

        mcClient.on('error', (err) => {
          sendJson({ type: 'error', message: err.message });
        });
      } catch (err) {
        sendJson({ type: 'error', message: err.message });
      }
      return;
    }

    // 3. Forward Chat / Movement / Block Actions from Browser to Server
    if (!mcClient) return;

    if (msg.type === 'chat' && msg.message) {
      mcClient.queue('text', {
        type: 'chat',
        needs_translation: false,
        source_name: mcClient.username,
        xuid: '',
        platform_chat_id: '',
        filtered_message: '',
        message: String(msg.message)
      });
    } else if (msg.type === 'move' && msg.pos) {
      mcClient.queue('move_player', {
        runtime_id: mcClient.entityId || 1,
        position: { x: msg.pos.x, y: msg.pos.y, z: msg.pos.z },
        pitch: msg.pitch || 0,
        yaw: msg.yaw || 0,
        head_yaw: msg.yaw || 0,
        mode: 'normal',
        on_ground: Boolean(msg.onGround),
        ridden_runtime_id: 0,
        teleport_cause: 0,
        teleport_source_type: 0,
        tick: BigInt(Date.now())
      });
    }
  });

  ws.on('close', () => {
    console.log('[BedrockRelay] Browser client disconnected');
    if (mcClient) {
      try { mcClient.close(); } catch {}
      mcClient = null;
    }
  });
});
