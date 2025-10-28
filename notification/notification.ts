import { Subscription } from "encore.dev/pubsub";
import { userCreatedTopic } from "../user/user";

interface UserCreatedEvent {
  userId: string;
  email: string;
  createdAt: Date;
}

// Subscribe to user created events
const _ = new Subscription(userCreatedTopic, "send-welcome-notification", {
  handler: async (event: UserCreatedEvent) => {
    // In a real application, this would send an actual email/notification
    // For now, we'll just log the event
    console.log(`Sending welcome notification to user ${event.userId}`);
    console.log(`Email: ${event.email}`);
    console.log(`Created at: ${event.createdAt}`);
    
    // Simulate sending notification (e.g., via SendGrid, AWS SES, etc.)
    await sendWelcomeEmail(event.email, event.userId);
  },
  ackDeadline: 30, // seconds
  retryPolicy: {
    maxRetries: 3,
    minBackoff: 10, // seconds
    maxBackoff: 300, // seconds
  },
});

// Helper function to simulate sending a welcome email
async function sendWelcomeEmail(email: string, userId: string): Promise<void> {
  // Simulate API call to email service
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`✓ Welcome email sent to ${email} for user ${userId}`);
      resolve();
    }, 100);
  });
}
