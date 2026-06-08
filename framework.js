const net = require('net');

const fs = require('fs');
const path = require('path');

const STATUS_TEXT = {
  200: 'OK',
  201: 'Created',
  400: 'Bad Request',
  404: 'Not Found',
  500: 'Internal Server Error'
};

function parseRequest(data) {
  const requestText = data.toString();

  const [headerSection, body = ''] = requestText.split('\r\n\r\n');
  const lines = headerSection.split('\r\n');

  const [method, fullPath, version] = lines[0].split(' ');

  const headers = {};

  for (let i = 1; i < lines.length; i++) {
    const colonIndex = lines[i].indexOf(':');

    if (colonIndex !== -1) {
      const key = lines[i].slice(0, colonIndex).toLowerCase();
      const value = lines[i].slice(colonIndex + 1).trim();

      headers[key] = value;
    }
  }

  let parsedBody = body;

    if (
    headers['content-type'] &&
    headers['content-type'].includes('application/json')
    ) {
        try {
            parsedBody = body ? JSON.parse(body) : {};
        } catch {
            parsedBody = {};
        }
    }

  return {
    method,
    path: fullPath,
    version,
    headers,
    body: parsedBody
  };
}

function createResponse(socket) {
  let statusCode = 200;
  const headers = {
    Connection: 'close'
  };

  function sendRaw(body) {
    const statusText = STATUS_TEXT[statusCode] || 'OK';

    headers['Content-Length'] = Buffer.byteLength(body);

    let response = `HTTP/1.1 ${statusCode} ${statusText}\r\n`;

    for (const [key, value] of Object.entries(headers)) {
      response += `${key}: ${value}\r\n`;
    }

    response += '\r\n';
    response += body;

    socket.end(response);
  }

  return {
    status(code) {
      statusCode = code;
      return this;
    },

    set(key, value) {
      headers[key] = value;
      return this;
    },

    send(text) {
      headers['Content-Type'] = 'text/plain';
      sendRaw(text);
    },

    json(data) {
      headers['Content-Type'] = 'application/json';
      sendRaw(JSON.stringify(data));
    }
  };
}

function createApp() {
  const routes = [];

  const routeStats = {};

  let staticDir = null;

  function addRoute(method, path, handler) {
    routes.push({ method, path, handler });

    routeStats[`${method} ${path}`] = 0;
    }

  function findRoute(method, path) {
    return routes.find(route => {
      return route.method === method && route.path === path;
    });
  }

  function listen(port, callback) {
  const server = net.createServer((socket) => {
    socket.on('data', (data) => {
      const req = parseRequest(data);
      const res = createResponse(socket);

      if (staticDir && req.method === 'GET' && req.path.startsWith('/public/')) {
        const relativePath = req.path.replace('/public/', '');
        const filePath = path.join(staticDir, relativePath);

        const resolvedPath = path.resolve(filePath);
        const resolvedDir = path.resolve(staticDir);

        if (!resolvedPath.startsWith(resolvedDir)) {
          res.status(400).send('Bad request');
          return;
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const content = fs.readFileSync(filePath);

          const header =
            'HTTP/1.1 200 OK\r\n' +
            'Content-Type: text/html\r\n' +
            `Content-Length: ${content.length}\r\n` +
            'Connection: close\r\n' +
            '\r\n';

          socket.write(header);
          socket.end(content);
          return;
        }
      }

      const route = findRoute(req.method, req.path);

      if (route) {
        const key = `${req.method} ${req.path}`;

        if (routeStats[key] !== undefined) {
            routeStats[key]++;
        }
        route.handler(req, res);
      } else {
        res.status(404).json({ error: 'Route not found' });
      }
    });
  });

  server.listen(port, callback);
}

  return {
    get(path, handler) {
        addRoute('GET', path, handler);
    },

    post(path, handler) {
        addRoute('POST', path, handler);
    },

    files(dir) {
        staticDir = dir;
    },

    stats() {
        return routeStats;
    },

    listen
    };
}

module.exports = createApp;