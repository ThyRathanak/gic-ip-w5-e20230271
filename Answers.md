# Week 11 Answers

## 1. Give one request on the Campus Events API that returns 401 and one that returns 403. What is the difference?

A request to `POST /events` without an Authorization token returns **401 Unauthorized**. A request to `POST /events` with a valid student token returns **403 Forbidden** because students are not allowed to create events. The difference is that 401 means the user is not authenticated, while 403 means the user is authenticated but does not have permission.

## 2. The database leaks. Why can the attacker not log in as Dara, even though they have her passwordHash? What would change if we had used SHA-256 without a salt?

The attacker cannot directly log in as Dara because the database stores an Argon2 password hash instead of her original password. Argon2 is designed to make password guessing expensive, so the attacker must try to crack the hash to discover her password. If we used SHA-256 without a salt, attackers could use precomputed rainbow tables and quickly compare common passwords against the hashes.

## 3. The JWT payload says "role": "STUDENT". A student edits it to ORGANISER and sends it. Which line of code refuses it, and why?

The line `await this.jwt.verifyAsync<JwtPayload>(token)` in `jwt-auth.guard.ts` refuses the modified token. Changing the JWT payload changes its signature, so verification fails because the attacker does not know the server's secret key. The API returns 401 Unauthorized instead of accepting the modified role.

## 4. The Vue router guard already hides /events/new from students. Why must the API check the role again?

The Vue router guard only controls what users can see in the browser, so it is not a security boundary. An attacker can bypass the frontend and send HTTP requests directly to the API using tools such as Postman or curl. Therefore, the backend must verify the JWT and check the user's role before allowing protected operations.

## 5. We keep the token in localStorage. What can an XSS attack do with it, and what would an httpOnly cookie change?

An XSS attack can run malicious JavaScript in the website and read the JWT from localStorage, allowing an attacker to steal the token and impersonate the user. An `httpOnly` cookie cannot be read directly by JavaScript, making token theft through this method more difficult. However, cookies need additional protections such as `Secure`, `SameSite`, and appropriate CSRF protection.
