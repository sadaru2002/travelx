export interface TourEvent {
  type: 'tour.created' | 'tour.published' | 'tour.updated';
  tourId: string;
  operatorId: string;
  timestamp: string;
}

export class TourEventEmitter {
  emit(event: TourEvent): void {
    console.log(`[tour-service:event] ${event.type} -> Tour: ${event.tourId} (Operator: ${event.operatorId})`);
  }
}

export const tourEventEmitter = new TourEventEmitter();

