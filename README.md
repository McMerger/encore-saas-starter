# encore-saas-starter

Event-driven SaaS backend starter template built with **TypeScript**, **Encore.ts** (`encore.dev`), and **PostgreSQL**.

## Project Structure

```text
├── encore.app                              # Encore app configuration (id: encore-saas-starter, lang: ts)
├── package.json                            # Dependencies and scripts ("test": "encore test")
├── tsconfig.json                           # TypeScript compiler configuration
├── user/
│   ├── user.ts                             # User management CRUD API & userCreatedTopic publisher
│   └── migrations/
│       └── 1_create_users_table.up.sql     # PostgreSQL users table migration with indexes
└── notification/
    └── notification.ts                     # Pub/Sub subscription ("send-welcome-notification") on userCreatedTopic
```

## Key Features

- **User Service (`user/`):** Manages users with a PostgreSQL schema migration (`1_create_users_table.up.sql`) and publishes user creation events via `userCreatedTopic`.
- **Event-Driven Notifications (`notification/`):** Subscribes to `userCreatedTopic` using `encore.dev/pubsub` (`Subscription`) to handle `UserCreatedEvent` payloads (`userId`, `email`, `createdAt`) for welcome notifications.
- **Type-Safe Stack:** Configured with `encore.dev` (`^1.44.0`) and TypeScript (`^5.6.0`).

## Testing

```bash
npm install
npm test
```

`npm test` runs `encore test` as defined in `package.json`.
