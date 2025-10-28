import { api, APIError } from "encore.dev/api";
import { SQLDatabase } from "encore.dev/storage/sqldb";
import { Topic } from "encore.dev/pubsub";

// PostgreSQL database instance
const db = new SQLDatabase("users", {
  migrations: "./migrations",
});

// Define the user created event topic
interface UserCreatedEvent {
  userId: string;
  email: string;
  createdAt: Date;
}

export const userCreatedTopic = new Topic<UserCreatedEvent>("user-created", {
  deliveryGuarantee: "at-least-once",
});

// Request/Response types for type-safe APIs
interface CreateUserRequest {
  email: string;
  name: string;
}

interface CreateUserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

interface GetUserRequest {
  id: string;
}

interface GetUserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

interface ListUsersResponse {
  users: GetUserResponse[];
}

// API endpoint: Create a new user
export const createUser = api(
  { method: "POST", path: "/users", expose: true },
  async (req: CreateUserRequest): Promise<CreateUserResponse> => {
    // Validate email format
    if (!req.email.includes("@")) {
      throw APIError.invalidArgument("Invalid email format");
    }

    // Insert user into database
    const result = await db.query(
      `INSERT INTO users (email, name) VALUES ($1, $2) RETURNING id, email, name, created_at`,
      [req.email, req.name]
    );

    const user = result.rows[0];

    // Publish user created event
    await userCreatedTopic.publish({
      userId: user.id,
      email: user.email,
      createdAt: user.created_at,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.created_at,
    };
  }
);

// API endpoint: Get a user by ID
export const getUser = api(
  { method: "GET", path: "/users/:id", expose: true },
  async (req: GetUserRequest): Promise<GetUserResponse> => {
    const result = await db.query(
      `SELECT id, email, name, created_at FROM users WHERE id = $1`,
      [req.id]
    );

    if (result.rows.length === 0) {
      throw APIError.notFound("User not found");
    }

    const user = result.rows[0];
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.created_at,
    };
  }
);

// API endpoint: List all users
export const listUsers = api(
  { method: "GET", path: "/users", expose: true },
  async (): Promise<ListUsersResponse> => {
    const result = await db.query(
      `SELECT id, email, name, created_at FROM users ORDER BY created_at DESC`
    );

    return {
      users: result.rows.map((row) => ({
        id: row.id,
        email: row.email,
        name: row.name,
        createdAt: row.created_at,
      })),
    };
  }
);
