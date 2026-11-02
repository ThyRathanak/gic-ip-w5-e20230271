# Week 05 – Answers

### 1. Refreshing the browser on `/events/2`

In development, the Vite dev server receives the browser request and serves `index.html` using its SPA fallback. Then Vue Router reads `/events/2` and displays the EventDetailPage. In production, the web server must also be configured to return `index.html` for frontend routes so refreshing the page does not return a 404 error.

### 2. Can a student still create an event?

Yes. A student can bypass the frontend route guard and send a POST request directly to the API using tools like Postman or the browser's developer tools. The backend must check the user's authentication and role before allowing event creation. Frontend guards alone cannot provide security.

### 3. Why use `watch` with `immediate: true`?

Using only `onMounted` fetches the event when the component is first mounted. If the user navigates from `/events/2` to `/events/3`, Vue may reuse the same component, so `onMounted` will not run again and the old event may still be displayed. A watcher with `immediate: true` fetches the initial event and also fetches a new event whenever the route ID changes.

### 4. Why use `storeToRefs(store)`?

Pinia stores are reactive, but directly destructuring state properties can lose their reactivity. `storeToRefs(store)` converts state and getters into refs, so they remain reactive when used in the component. This allows the page to update automatically when the store data changes.

### 5. What happens if the second booking request fails?

If the POST request succeeds but the PATCH request fails, the booking is saved, but the event's booked seat count is not updated. This can cause inconsistent data and may allow more seats to be booked than are available. The server should handle both operations in one database transaction so either both succeed or both are rolled back.