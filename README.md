# Catalog Studio

Vue 3 frontend for managing Laravel `categories` and `products` through your API.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file and point it to your backend API:

```bash
copy .env.example .env
```

3. Start the app:

```bash
npm run dev
```

## API expectation

The app expects these endpoints under `VITE_API_BASE_URL`:

- `GET /categories`
- `POST /categories`
- `PUT /categories/:id`
- `DELETE /categories/:id`
- `GET /products`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`

The product form sends:

- `name`
- `dec`
- `price`
- `qty`
- `category_id`
