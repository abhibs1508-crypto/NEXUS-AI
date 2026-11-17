import net from 'net';
import dns from 'dns';

const ips = ['52.77.146.31', '52.74.252.201', '54.255.219.82', 'aws-0-ap-southeast-1.pooler.supabase.com'];
const ports = [5432, 6543];

for (const host of ips) {
  for (const port of ports) {
    const start = Date.now();
    const socket = net.createConnection({ host, port, timeout: 5000 }, () => {
      console.log(`[SUCCESS] Connected to ${host}:${port} in ${Date.now() - start}ms`);
      socket.destroy();
    });
    socket.on('timeout', () => {
      console.log(`[TIMEOUT] Timeout connecting to ${host}:${port} after ${Date.now() - start}ms`);
      socket.destroy();
    });
    socket.on('error', (err) => {
      console.log(`[ERROR] ${host}:${port} -> ${err.message}`);
    });
  }
}
