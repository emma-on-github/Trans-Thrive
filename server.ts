import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import handler from './api/monthly-feed.ts';
import thumbnailHandler from './api/thumbnail.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');

  // Mount the Vercel serverless function handler directly for local & container parity
  app.get('/api/monthly-feed', async (req, res) => {
    await handler(
      {
        method: req.method,
        query: req.query as Record<string, string | string[] | undefined>,
      },
      {
        setHeader: (name: string, value: string) => {
          if (!isProd && name.toLowerCase() === 'cache-control') {
            res.setHeader('Cache-Control', 'no-store');
            return;
          }
          res.setHeader(name, value);
        },
        status: (code: number) => {
          res.status(code);
          return {
            setHeader: (name: string, value: string) => {
              if (!isProd && name.toLowerCase() === 'cache-control') {
                res.setHeader('Cache-Control', 'no-store');
                return;
              }
              res.setHeader(name, value);
            },
            status: (nextCode: number) => {
              res.status(nextCode);
              return res;
            },
            json: (body: unknown) => {
              res.json(body);
            },
          };
        },
        json: (body: unknown) => {
          res.json(body);
        },
      }
    );
  });

  app.get('/api/thumbnail', async (req, res) => {
    await thumbnailHandler(
      {
        method: req.method,
        query: req.query as Record<string, string | string[] | undefined>,
      },
      {
        setHeader: (name: string, value: string) => {
          res.setHeader(name, value);
        },
        status: (code: number) => {
          res.status(code);
          return {
            setHeader: (name: string, value: string) => {
              res.setHeader(name, value);
            },
            status: (nextCode: number) => {
              res.status(nextCode);
              return res;
            },
            send: (body: Buffer) => {
              res.send(body);
            },
            end: (body?: Buffer | string) => {
              res.end(body);
            },
            json: (body: unknown) => {
              res.json(body);
            },
          };
        },
        send: (body: Buffer) => {
          res.send(body);
        },
        end: (body?: Buffer | string) => {
          res.end(body);
        },
        json: (body: unknown) => {
          res.json(body);
        },
      }
    );
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Trans Thrive server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
