# Creative HTTP Server Framework

## Overview

This project implements a custom HTTP server framework built entirely from scratch using Node.js's low-level `net` module.

The purpose of the project is to demonstrate how web frameworks such as Express work behind the scenes by manually handling HTTP requests, routing, response generation, JSON parsing, and static file serving.

No built-in HTTP server libraries (`http`, `http2`) or third-party frameworks were used.

---

## Features

### HTTP Request Parsing

The framework manually parses incoming HTTP/1.1 requests and extracts:

* HTTP Method
* Request Path
* Headers
* Request Body
* HTTP Version

---

### HTTP Response Generation

The framework manually builds valid HTTP responses, including:

* Status Line
* Headers
* Content-Length
* Response Body

Supported status codes include:

* 200 OK
* 201 Created
* 400 Bad Request
* 404 Not Found
* 500 Internal Server Error

---

### Routing System

The framework supports method-based routing similar to Express.

Example:

```js
app.get('/hello', (req, res) => {
  res.json({ message: 'Hello route works!' });
});

app.post('/users', (req, res) => {
  res.status(201).json({
    message: 'User created'
  });
});
```

---

### JSON Request Body Parsing

The framework supports JSON request bodies for POST requests.

Example:

```json
{
  "name": "Dana",
  "email": "dana@test.com"
}
```

Parsed data becomes available through:

```js
req.body
```

---

### Static File Serving

The framework can serve static files from a designated directory.

Example:

```js
app.files('./public');
```

Accessing:

```txt
http://localhost:3000/public/index.html
```

will serve the corresponding file from the public folder.

---

## Creative Feature – Route Analytics

A custom Route Analytics system was added as an extra feature.

The framework automatically tracks how many times each registered route has been accessed.

Statistics can be viewed through:

```txt
http://localhost:3000/stats
```

Example response:

```json
{
  "GET /": 16,
  "GET /hello": 10,
  "POST /users": 2,
  "GET /stats": 1
}
```

This feature provides basic usage analytics and demonstrates how additional framework functionality can be built on top of the routing system.

---

## Example Usage

```js
const createApp = require('./framework');

const app = createApp();

app.get('/', (req, res) => {
  res.json({ message: 'Home route' });
});

app.get('/hello', (req, res) => {
  res.json({ message: 'Hello route works!' });
});

app.post('/users', (req, res) => {
  res.status(201).json({
    message: 'User created',
    body: req.body
  });
});

app.get('/stats', (req, res) => {
  res.json(app.stats());
});

app.files('./public');

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
```

---

## Running the Project

Install dependencies:

```bash
npm install
```

Start the server:

```bash
node server.js
```

Open a browser and visit:

```txt
http://localhost:3000/
```

---

## Technologies Used

* Node.js
* net module
* fs module
* path module

No external HTTP libraries or frameworks were used.

---

## Design Choices

The framework was inspired by Express.js and provides a simple API for defining routes and serving static files.

A custom Route Analytics feature was added to make the framework more developer-friendly by providing visibility into route usage statistics.

The project focuses on demonstrating how HTTP servers and web frameworks operate internally while maintaining a simple and easy-to-use API.
