# sxpense Web

> A modern expense-sharing web app built with **Next.js 15** and **Appwrite**.

Track personal expenses privately, create groups with friends or roommates, split costs flexibly, and calculate who owes what — all in one clean, production-grade app.

---

## ✨ Features

- 🔒 **Private expense tracking** — Personal expenses are visible only to you
- 👥 **Shared groups** — Roommates, trips, couples, families, friends
- ⚖️ **Flexible split types** — Equal, exact amounts, percentage, custom shares
- 💳 **Balance calculations** — Who paid, who owes, net balances per member
- 🧮 **Smart settlements** — Minimum-transfer algorithm to settle all debts
- 📊 **Reports** — Monthly charts, category breakdown, spending insights
- 🧾 **Receipt uploads** — Attach receipts to expenses (Appwrite Storage)
- 🌙 **Dark mode** — Full dark/light theme support
- 📱 **Fully responsive** — Mobile-first, desktop-optimized

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| Forms | react-hook-form + Zod |
| State | Zustand |
| Charts | Recharts |
| Backend | Appwrite (Auth, Database, Storage, Realtime) |
| Deployment | Vercel (frontend) + Appwrite Cloud (backend) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (marketing)/       # Landing page
│   ├── (auth)/            # Login, Signup
│   └── (dashboard)/       # Authenticated pages
│       ├── dashboard/
│       ├── personal/
│       ├── groups/
│       ├── reports/
│       └── settings/
├── features/
│   └── auth/              # Auth provider & context
├── lib/
│   ├── appwrite/          # All Appwrite service wrappers
│   │   ├── client.ts      # SDK initialization
│   │   ├── auth.ts        # Authentication
│   │   ├── expenses.ts    # Personal & shared expense CRUD
│   │   ├── groups.ts      # Group & member management
│   │   └── settlements.ts # Balance calc & settlement algorithm
│   ├── constants/         # Categories, group types, split types
│   ├── types/             # All TypeScript interfaces
│   ├── utils/             # formatCurrency, formatDate, cn, etc.
│   └── validators/        # Zod schemas for all forms
├── store/
│   └── auth.store.ts      # Zustand auth state
└── middleware.ts           # Route protection
```

---

## 🚀 Getting Started

### 1. Clone and install

```bash
git clone https://github.com/your-username/settivo-web
cd settivo-web
npm install
```

### 2. Set up Appwrite

1. Create a free account at [cloud.appwrite.io](https://cloud.appwrite.io)
2. Create a new project
3. Enable **Web** platform with `localhost` hostname
4. Copy your **Project ID** and **Endpoint**

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_APPWRITE_DATABASE_ID=settivo_db

NEXT_PUBLIC_APPWRITE_USERS_PROFILE_COLLECTION_ID=users_profile
NEXT_PUBLIC_APPWRITE_GROUPS_COLLECTION_ID=groups
NEXT_PUBLIC_APPWRITE_GROUP_MEMBERS_COLLECTION_ID=group_members
NEXT_PUBLIC_APPWRITE_EXPENSES_COLLECTION_ID=expenses
NEXT_PUBLIC_APPWRITE_EXPENSE_PARTICIPANTS_COLLECTION_ID=expense_participants
NEXT_PUBLIC_APPWRITE_SETTLEMENTS_COLLECTION_ID=settlements
NEXT_PUBLIC_APPWRITE_CATEGORIES_COLLECTION_ID=categories

NEXT_PUBLIC_APPWRITE_RECEIPTS_BUCKET_ID=receipts
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set up Appwrite Database

Option A — **Run the setup script** (requires a Server API key):

```bash
APPWRITE_SERVER_KEY=your_server_key node scripts/setup-appwrite.js
```

Option B — **Manual setup** in Appwrite Console:

Create a database named `settivo_db`, then create the following collections with these attributes:

#### `users_profile`
| Field | Type | Required |
|---|---|---|
| user_id | String(36) | ✅ |
| name | String(100) | ✅ |
| email | String(200) | ✅ |
| avatar_url | String(500) | ❌ |
| currency | String(10) | ✅ default: INR |
| created_at | Datetime | ✅ |
| updated_at | Datetime | ✅ |

#### `groups`
| Field | Type | Required |
|---|---|---|
| name | String(100) | ✅ |
| description | String(500) | ❌ |
| created_by | String(36) | ✅ |
| group_type | String(30) | ✅ |
| created_at | Datetime | ✅ |
| updated_at | Datetime | ✅ |

#### `group_members`
| Field | Type | Required |
|---|---|---|
| group_id | String(36) | ✅ |
| user_id | String(36) | ✅ |
| role | String(20) | ✅ default: member |
| joined_at | Datetime | ✅ |

#### `expenses`
| Field | Type | Required |
|---|---|---|
| type | String(20) | ✅ |
| group_id | String(36) | ❌ |
| created_by | String(36) | ✅ |
| title | String(200) | ✅ |
| amount | Float | ✅ |
| category | String(50) | ✅ |
| paid_by_user_id | String(36) | ✅ |
| expense_date | Datetime | ✅ |
| note | String(1000) | ❌ |
| receipt_url | String(500) | ❌ |
| split_type | String(20) | ❌ |
| is_recurring | Boolean | ❌ |
| created_at | Datetime | ✅ |
| updated_at | Datetime | ✅ |

#### `expense_participants`
| Field | Type | Required |
|---|---|---|
| expense_id | String(36) | ✅ |
| user_id | String(36) | ✅ |
| owed_amount | Float | ✅ |
| percentage | Float | ❌ |
| share_units | Float | ❌ |

#### `settlements`
| Field | Type | Required |
|---|---|---|
| group_id | String(36) | ✅ |
| from_user_id | String(36) | ✅ |
| to_user_id | String(36) | ✅ |
| amount | Float | ✅ |
| status | String(20) | ✅ default: pending |
| note | String(500) | ❌ |
| created_at | Datetime | ✅ |
| settled_at | Datetime | ❌ |

### 5. Create Storage Bucket

In Appwrite Console → Storage → Create Bucket:
- **Name**: `receipts`
- **Bucket ID**: `receipts`
- **Permissions**: Read for `users`, Write for `users`
- **Max file size**: 5MB
- **Allowed extensions**: jpg, jpeg, png, pdf, webp

### 6. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📐 Data & Business Logic

### Balance Calculation

For each group member:
- `total_paid` = sum of all group expenses where `paid_by_user_id` = member
- `total_owed` = sum of `owed_amount` across all `expense_participants` records for member
- `net_balance` = `total_paid - total_owed`
  - **Positive** → member should receive money
  - **Negative** → member owes money

### Settlement Algorithm

Uses a greedy two-pointer approach on sorted creditors/debtors:
1. Sort members into creditors (net > 0) and debtors (net < 0)
2. Match largest debtor with largest creditor
3. Generate a transfer for `min(|debtor|, |creditor|)`
4. Repeat until all balances are within floating-point tolerance

Result: **minimum number of transactions** to settle all debts.

### Split Types

| Type | Logic |
|---|---|
| `equal` | `amount / n` for each participant |
| `exact` | User-specified owed amounts (must sum to total) |
| `percentage` | `amount * pct / 100` (percentages must sum to 100) |
| `shares` | `amount * shares / totalShares` |

---

## 🔐 Security

- Personal expenses use `Permission.read(Role.user(userId))` — only owner can access
- Shared expenses use per-member permissions at creation time
- Settlement records use two-user permissions (from + to)
- Receipt files use the same permission model as their parent expense
- Route middleware prevents unauthenticated access to dashboard routes

---

## 🚢 Deployment

### Vercel (Frontend)

```bash
npm run build
# Push to GitHub and connect repo to Vercel
# Add all NEXT_PUBLIC_* env vars in Vercel project settings
```

### Appwrite Cloud (Backend)

Already hosted — just configure your project ID and endpoint.

For self-hosted Appwrite:
```bash
# Follow Appwrite self-hosting docs: https://appwrite.io/docs/advanced/self-hosting
```

---

## 🗺️ Roadmap

- [ ] Realtime updates via Appwrite Realtime subscriptions
- [ ] Email invitations to groups
- [ ] Recurring expense automation
- [ ] Multi-month report history
- [ ] CSV/PDF export
- [ ] Mobile app (React Native)

---

## 📝 License

MIT — free for personal and commercial use.
