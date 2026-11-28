export interface AuthEvent {
  type: 'user.registered' | 'operator.approved';
  userId: string;
  email: string;
  timestamp: string;
}

export class AuthEventEmitter {
  emit(event: AuthEvent): void {
    // In production, emit to RabbitMQ/Kafka or log to outbox
    console.log(`[auth-service:event] ${event.type} -> User: ${event.userId} (${event.email})`);
  }
}

export const authEventEmitter = new AuthEventEmitter();

