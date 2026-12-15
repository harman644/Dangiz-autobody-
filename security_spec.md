# Security Specification — DANGIZ AUTOBODY PVT LTD

## 1. Data Invariants
1. **Admin Authority**: Only an authenticated user whose verified email (`request.auth.token.email_verified == true`) matches one of the authorized administrator emails (`dangizautobody@pm.me`, `jaswindersohal54@gmail.com`, `shonkijatt270808@gmail.com`, case-insensitive) has administrative privileges across CRM collections (`bookings`, `claims`, `crmCustomers`, `enquiries`, `services`, `gallery`, `reviews`, `siteContent`, `activityLogs`).
2. **Customer Profile Isolation**: A user can only read or write `users/{userId}` when `request.auth.uid == userId` and `email_verified == true`. Users can never self-assign `role: 'admin'`.
3. **Booking Ownership & Slot Atomicity**: A customer can only create a booking with `customerId == request.auth.uid`, initial `status == 'Pending'`, and a corresponding atomic `bookedSlots/{slotKey}` document that does not already exist (`existsAfter` verified). Customers can only read their own bookings and request cancellation; only admin can approve, reschedule, assign technicians, or delete.
4. **Insurance Claim Isolation**: Customers can only create claims with `customerId == request.auth.uid` and initial `status == 'Submitted'`, and can only read their own claims. Only admin can transition claim statuses or edit internal notes.
5. **Enquiry PII Protection**: Anyone can submit a strictly validated `New` enquiry to `enquiries`, but zero public `get` or `list` access is permitted—only admin can read, update, or delete leads.
6. **Review Moderation**: Only reviews with `approved == true` are publicly readable. Customers can submit unapproved reviews (`approved == false`); only admin can set `approved = true`, edit, or delete.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: `{ email: 'shonkijatt270808@gmail.com', email_verified: false }` reading `/crmCustomers/c1`.
2. **Customer Privilege Escalation**: Customer creating `/users/{uid}` with `{ role: 'admin' }`.
3. **Cross-Tenant Booking Read**: Customer A listing `/bookings` without `where('customerId', '==', uidA)` or reading Customer B's booking.
4. **Booking Status Tampering**: Customer updating their own booking from `Pending` directly to `Confirmed` or setting `quotedAmount`.
5. **Double Booking Race**: Creating a booking for an already reserved `bookedSlots/{slotKey}`.
6. **Shadow Field Injection**: Creating a booking with an extra ghost field `{ isVerified: true }` not in `keys().hasOnly(...)`.
7. **Timestamp Forgery**: Creating a booking with backdated `createdAt` instead of `request.time`.
8. **Cross-Tenant Claim Read**: Customer A attempting `get` on Customer B's `/claims/{claimId}`.
9. **Claim Status Shortcutting**: Customer updating their `/claims/{claimId}` from `Submitted` to `Approved`.
10. **Enquiry Scraping**: Non-admin authenticated user executing `list` on `/enquiries`.
11. **Self-Approved Review**: Customer creating a review with `{ approved: true }`.
12. **Resource Poisoning / ID Injection**: Writing to `/bookings/${'a'.repeat(500)}` or injecting a 50KB `notes` field.
