# PizzaVilla 🍕

*Fresh from our villa. Delivered to yours.*

**Oasis Infobyte | Web Development and Designing Internship | Level 3, Task 1**

[Open PizzaVilla](https://pizzavilla-sugan-omega.vercel.app/) · [Explore the menu](https://pizzavilla-sugan-omega.vercel.app/menu) · [Build a pizza](https://pizzavilla-sugan-omega.vercel.app/build)

Developed by **Sugan Chandrasekar**, Software and Intelligent Systems undergraduate.

PizzaVilla connects a customer's pizza order to the kitchen's ingredient inventory. Customers can customize a pizza and follow its preparation. Administrators can manage stock and advance orders through delivery stages.

> Internship demonstration only. Use sample delivery details. No real deliveries or live payments. PayHere sandbox authorization is unresolved, so online payment has not been verified end to end.

## Try the project

1. Register, verify your email and sign in. Password recovery is available by email.
2. Choose a menu pizza or build one with a base, sauce, cheese and multiple vegetables.
3. Review quantities, customization, delivery charges and the total in LKR.
4. Enter delivery details and select cash on delivery for the demo or PayHere for sandbox testing.
5. Open [My orders](https://pizzavilla-sugan-omega.vercel.app/orders). The dashboard polls every five seconds for **Order Received → In Kitchen → Sent to Delivery**.

## Administration

Use the [separate admin login](https://pizzavilla-sugan-omega.vercel.app/admin/login) with a provisioned administrator account. Public signup does not grant admin privileges.

- Review incoming orders, delivery information and preparation stages.
- Inspect ingredient quantities and edit stock and thresholds.
- Confirmed orders use an inventory transaction. Cash orders remain payable on delivery.
- Scheduled low-stock email delivery still needs verification. Test threshold crossings and duplicate suppression before submission.

## Implementation and assignment scope

| Layer | PizzaVilla implementation |
| --- | --- |
| Frontend | React, TypeScript and Vite |
| Backend | Node.js functions on Vercel |
| Authentication | Supabase Auth with JWT sessions and email verification |
| Database | Supabase PostgreSQL with row-level security |
| Checkout | PayHere Sandbox and demo cash on delivery |
| Hosting | Vercel |

The original brief specifies Express, MongoDB and Razorpay test mode. This version uses serverless functions, PostgreSQL and PayHere for a Sri Lankan LKR checkout. Confirm these substitutions with the internship supervisor. The project is a prototype.

## Local setup

Install Node.js, npm and the Vercel CLI. From a terminal run the following commands.

```sh
git clone https://github.com/Coder-Sugan-cyper/OIBSIP-.git
cd OIBSIP-
npm ci
npm run build
vercel dev
```

For frontend-only work use npm run dev. For checkout use vercel dev with the environment configured. The production build outputs dist.

### Database and configuration

Review the repository SQL scripts before applying them to a fresh project. The existing demo database already has inventory and demo tables. Avoid rerunning initialization on populated databases. Checkout also requires this additive migration after creating villa_sales.

```sql
alter table public.villa_sales add column if not exists delivery jsonb;
```

Keep local values in an ignored .env.local file and configure deployment values in Vercel. Never commit credentials.

| Scope | Variables |
| --- | --- |
| Browser | VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY |
| Server only | SUPABASE_SERVICE_ROLE_KEY, PAYHERE_MERCHANT_ID, PAYHERE_SECRET, SITE_URL |
| Scheduled email configuration | CRON_SECRET, RESEND_API_KEY, ALERT_FROM, ADMIN_EMAIL |

Set SITE_URL to the public HTTPS origin. Configure Supabase redirects for /login and /reset. Update canonical links when changing domains. Leave the obsolete VITE_ENABLE_PAYHERE switch unset. Redeploy after changing environment variables.

### Payment verification

Follow the [PayHere Checkout API](https://support.payhere.lk/api-%26-mobile-sdk/checkout-api). Use an approved integration for a domain you control and its matching sandbox credentials. The server calculates totals and signs checkout requests. PayHere must be able to reach /api/pay?notify=1 publicly. A browser redirect alone cannot confirm payment.

Before submission, test cancellation, a signed success callback, duplicate callbacks, stock conflicts, admin access restrictions and email alerts. Verify order history and inventory after each test. Pending payments, chargebacks and stock conflicts may require manual review.
