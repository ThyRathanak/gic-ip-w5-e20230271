import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

// void [ConflictException, NotFoundException]; // you will need these
import { PrismaService } from '../prisma/prisma.service.js';
import type { Booking } from '../generated/prisma/client.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Booking[]> {
    return this.prisma.booking.findMany({ orderBy: { createdAt: 'desc' } });
  }

  // TODO C1: in ONE transaction (this.prisma.$transaction(async (tx) => { ... })):
  //  - 404 if the event does not exist
  //  - add dto.seats to event.booked ONLY IF they fit, using tx.event.updateMany with a
  //    condition in where; if no row was updated, throw ConflictException(`Only ${left} seat(s) left`)
  //  - create and return the booking
  // Read first, check in JavaScript, then update is NOT enough: see the last e2e test.
 create(eventId: number, dto: CreateBookingDto): Promise<Booking> {
    return this.prisma.$transaction(async (tx) => {

      // 1. Find event
      const event = await tx.event.findUnique({
        where: { id: eventId },
      });

      // 2. Check if event exists
      if (!event) {
        throw new NotFoundException(`Event ${eventId} not found`);
      }

      // 3. Calculate remaining seats
      const left = event.capacity - event.booked;

      // 4. Update ONLY if enough seats are available
      const result = await tx.event.updateMany({
        where: {
          id: eventId,
          booked: {
            lte: event.capacity - dto.seats,
          },
        },
        data: {
          booked: {
            increment: dto.seats,
          },
        },
      });

      // 5. If no event was updated, seats are unavailable
      if (result.count === 0) {
        throw new ConflictException(
          `Only ${left} seat(s) left`,
        );
      }

      // 6. Create booking
      return tx.booking.create({
        data: {
          eventId,
          seats: dto.seats,
          name: dto.name,
          email: dto.email,
        },
      });
    });
  }

  // TODO C2: 404 if the booking does not exist; otherwise delete it AND give its seats
  // back to the event, both in one transaction (the array form of $transaction is enough)
  async remove(id: number): Promise<void> {

    // 1. Check if booking exists
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException(`Booking ${id} not found`);
    }

    // 2. Delete booking and decrement booked seats
    await this.prisma.$transaction([
      this.prisma.booking.delete({
        where: { id },
      }),

      this.prisma.event.update({
        where: { id: booking.eventId },
        data: {
          booked: {
            decrement: booking.seats,
          },
        },
      }),
    ]);
  }
}
