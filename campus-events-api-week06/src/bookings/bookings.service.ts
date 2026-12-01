import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventsService } from '../events/events.service.js';
import type { Booking } from './booking.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  private bookings: Booking[] = [];
  private nextId = 1;

  // Nest creates EventsService once and passes it in: dependency injection
  constructor(private readonly events: EventsService) {}

  findAll(): Booking[] {
    return [...this.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  // TODO C2: create(eventId, dto)
  //   1. find the event (EventsService.findOne already throws 404)
  //   2. if dto.seats is more than the seats left, throw ConflictException (409)
  //      with a message such as "Only 3 seat(s) left"
  //   3. increase event.booked, store a new Booking with the next id and createdAt = now, return it
   create(eventId: number, dto: CreateBookingDto): Booking {
    // 1. Find event (404 if not found)
    const event = this.events.findOne(eventId);

    // 2. Calculate remaining seats
    const left = event.capacity - event.booked;

    // 3. Check available seats (409 if insufficient)
    if (dto.seats > left) {
      throw new ConflictException(
        `Only ${left} seat(s) left`,
      );
    }

    // 4. Increase booked seats
    event.booked += dto.seats;

    // 5. Create booking
    const booking: Booking = {
      id: this.nextId++,
      eventId: eventId,
      name: dto.name,
      email: dto.email,
      seats: dto.seats,
      createdAt: new Date().toISOString(),
    };

    // 6. Save booking
    this.bookings.push(booking);

    // 7. Return booking
    return booking;
  }

  // TODO C3: remove(id): 404 if the booking does not exist; give its seats back to the event; delete it.
  remove(id: number): void {
    // 1. Find booking
    const booking = this.bookings.find((b) => b.id === id);

    // 2. Check booking exists
    if (!booking) {
      throw new NotFoundException(`Booking ${id} not found`);
    }

    // 3. Find associated event
    const event = this.events.findOne(booking.eventId);

    // 4. Return seats to event
    event.booked -= booking.seats;

    // 5. Delete booking
    this.bookings = this.bookings.filter((b) => b.id !== id);
  }
}
