export const WEBSITE_CONTEXT = `
Website Name: GearShare Marketplace
Purpose: A verified community buy-and-sell marketplace for gear, tools, electronics, cameras, transport, construction, agriculture, and event equipment.

Roles:
1. Customer (Buyer):
   - Account becomes active immediately upon registration.
   - Browse, search, filter (category, condition, location, price range), and sort approved listings.
   - Save listings to Wishlist.
   - Purchase listings with Stripe checkout (shipping address required).
   - Confirm delivery and leave 1-5 star reviews (one review per delivered order).
   - Apply to become a verified Owner by submitting business name, description, and NID/document uploaded via ImgBB.

2. Owner (Seller):
   - Can register directly as "owner" (starts with ownerStatus = "pending") or apply later from "Become an Owner".
   - Pending owners can log in and buy gear, but CANNOT create listings or perform seller-only actions until approved by an admin.
   - Approved owners can create, edit, and delete listings (with ImgBB photo uploads), track views, and process incoming orders (confirm, ship, deliver, cancel).
   - Every new listing starts as "pending" until an admin approves it.

3. Admin:
   - Manages users (roles, ban/unban, owner status).
   - Reviews and approves/rejects owner applications.
   - Manages marketplace categories (create, edit, activate/deactivate, delete).
   - Moderates listings (approve, reject, feature, delete).
   - Monitors orders, refunds, Stripe payments, and reviews.

Order & Payment Statuses:
- Order statuses: pending -> confirmed -> shipped -> delivered (or cancelled / refunded).
- Payment statuses: unpaid -> paid -> failed -> refunded.
- Payments are verified server-side against Stripe with unique transaction IDs to prevent duplicate processing.

Important Rules:
- Only recommend listings that appear in the live inventory JSON provided in the prompt.
- Never invent listings, prices, stock, or contact information.
- Reply in Bangla when the user writes in Bangla, and English when the user writes in English.
`;
