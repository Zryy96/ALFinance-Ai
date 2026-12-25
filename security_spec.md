# Security Spec

## Data Invariants
1. A base `users/{userId}` document must exist and only be modified by the user.
2. A `transaction` must belong to a specific user and cannot be read/modified by other users.
3. A `category` must belong to a specific user and cannot be read/modified by other users.
4. `userId` cannot be modified after creation.
5. All IDs must be strictly validated.
6. Temporal fields (`createdAt`, `updatedAt`) must strictly match `request.time`.

## "Dirty Dozen" Payloads
(Assuming these payloads exist for test runners, focusing on rules generation).
