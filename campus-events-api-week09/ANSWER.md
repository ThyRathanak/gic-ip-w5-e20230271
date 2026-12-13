# Week 09 – Answers

### 1. Why does Booking have an eventId column but Event has no bookingIds column? Where is the “many” side of a 1-N relation stored?

In a one-to-many (1-N) relationship, the foreign key is stored on the many side. Therefore, `Booking` has an `eventId` column that references `Event.id`, because one event can have many bookings. We do not need a `bookingIds` column in Event because the relationship can be found using the foreign key.

### 2. booked repeats information we could compute with COUNT and SUM over bookings. Why keep it, and what must the code do so it never becomes wrong?

We keep `booked` to quickly check the number of reserved seats without calculating SUM over all bookings every time. However, the code must update `booked` whenever a booking is created or deleted. These operations must use database transactions so that the booking records and the booked count always stay consistent.

### 3. What is the difference between prisma migrate dev and prisma generate? Which one changes the database?

`prisma migrate dev` creates and applies database migrations based on changes in the Prisma schema during development. `prisma generate` generates the Prisma Client code so the application can communicate with the database. Only `prisma migrate dev` changes the database; `prisma generate` changes generated code, not database records or tables.

### 4. A page lists 20 events with their bookings. One version runs 1 query, another runs 21. Name the problem and show how include fixes it.

This problem is called the **N+1 query problem**. It happens when the application runs one query to get all events and then runs another query for each event to get its bookings, resulting in 21 queries. We can use Prisma `include` to retrieve events and their bookings together:

```typescript
const events = await prisma.event.findMany({
  include: {
    bookings: true,
  },
});
```

This avoids making a separate query for every event.

### 5. Two students book the last seat at the same moment. Explain step by step why the read-check-update version can sell two seats and why the conditional updateMany cannot.

In the read-check-update version, both students can read that one seat is available before either updates the database. Both believe they can book the last seat, so both may create a booking and cause overbooking. With conditional `updateMany`, the database checks the available-seat condition and updates the row as one atomic operation. When the first booking takes the last seat, the second update no longer matches the condition, so it fails and returns a conflict error (409).