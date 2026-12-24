Multi-Vendor Marketplace
Database Architecture & ERD Documentation
Property	Details
Project	Multi-Vendor E-Commerce Marketplace
Database	PostgreSQL
ORM	Prisma
Architecture	Multi-Vendor
Primary Key	UUID
Monetary Data	DECIMAL
JSON Data	JSONB
Documentation	Mermaid ER Diagrams
Core Database Tables	34
1. Project Overview

This project is a multi-vendor e-commerce marketplace where multiple sellers can register, create stores, manage products, receive orders, and receive payouts.

Customers can browse products from different sellers, add products to their cart, place orders, make payments, track shipments, and submit reviews.

The platform administrator manages sellers, commissions, disputes, payments, and marketplace operations.

Main Actors
Actor	Responsibilities
Customer	Browse products, purchase, review, track orders
Seller	Manage stores, products, inventory, orders
Admin	Manage marketplace, sellers, commissions, disputes
System	Handle payments, notifications, inventory and background jobs
2. Complete System Architecture

This diagram provides a high-level overview of all marketplace modules.

mermaid
flowchart TB
    CUSTOMER[Customer]
    SELLER[Seller]
    ADMIN[Administrator]

    AUTH[Authentication & RBAC]

    USER[User Management]
    STORE[Store Management]
    PRODUCT[Product Management]
    INVENTORY[Inventory Management]
    CART[Shopping Cart]

    ORDER[Order Management]
    PAYMENT[Payment Management]
    REFUND[Refund Management]

    ACCOUNTING[Financial Accounting]
    PAYOUT[Seller Payouts]

    SHIPPING[Shipping & Tracking]
    REVIEW[Reviews & Ratings]
    WISHLIST[Wishlist]
    COUPON[Coupons & Discounts]
    DISPUTE[Dispute Management]
    NOTIFICATION[Notifications]
    AUDIT[Audit Logging]

    CUSTOMER --> AUTH
    SELLER --> AUTH
    ADMIN --> AUTH

    AUTH --> USER
    USER --> STORE
    STORE --> PRODUCT

    PRODUCT --> INVENTORY
    PRODUCT --> CART
    CART --> ORDER

    ORDER --> PAYMENT
    PAYMENT --> REFUND

    ORDER --> SHIPPING
    ORDER --> ACCOUNTING

    ACCOUNTING --> PAYOUT

    PRODUCT --> REVIEW
    PRODUCT --> WISHLIST

    ORDER --> COUPON
    ORDER --> DISPUTE

    ORDER --> NOTIFICATION
    PAYMENT --> NOTIFICATION
    SHIPPING --> NOTIFICATION

    AUTH --> AUDIT
    ORDER --> AUDIT
    ACCOUNTING --> AUDIT

3. Complete Database Modules

The database is divided into nine main modules.

No.	Module	Tables
A	Authentication & RBAC	users, roles, user_roles, user_sessions
B	Seller & Store	seller_profiles, stores
C	Products & Categories	categories, products, product_images, product_variants
D	Inventory	inventory, inventory_reservations, inventory_movements
E	Shopping Cart	carts, cart_items
F	Orders	orders, suborders, order_items, order_events
G	Payments & Refunds	payments, refunds
H	Financial Accounting	commission_rules, seller_ledger_entries, payouts
I	Other Entities	addresses, shipments, shipment_events, reviews, wishlists, wishlist_items, notifications, coupons, coupon_redemptions, disputes, audit_logs

Total: 34 tables.

4. Authentication & RBAC
Tables
users
roles
user_roles
user_sessions
ER Diagram
mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned
    USERS ||--o{ USER_SESSIONS : creates

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        string phone
        enum status
        timestamp email_verified_at
        timestamp created_at
        timestamp updated_at
    }

    ROLES {
        uuid id PK
        string name UK
        string description
    }

    USER_ROLES {
        uuid user_id FK
        uuid role_id FK
    }

    USER_SESSIONS {
        uuid id PK
        uuid user_id FK
        string refresh_token_hash
        timestamp expires_at
        timestamp revoked_at
        timestamp created_at
    }

Business Rules
A user can have multiple roles.
A role can belong to multiple users.
Passwords must always be stored as hashes.
Refresh tokens must be stored securely as hashes.
Suspended users cannot access protected resources.
5. Seller & Store Management
Tables
seller_profiles
stores
ER Diagram
mermaid
erDiagram
    USERS ||--o| SELLER_PROFILES : becomes
    SELLER_PROFILES ||--o{ STORES : owns

    SELLER_PROFILES {
        uuid id PK
        uuid user_id FK
        string business_name
        string business_email
        string business_phone
        string tax_identifier
        string verification_status
        string rejection_reason
        timestamp approved_at
        timestamp created_at
    }

    STORES {
        uuid id PK
        uuid seller_id FK
        string name
        string slug UK
        string description
        string logo_url
        string status
        timestamp created_at
        timestamp updated_at
    }

Business Rules
A user can register as a seller.
A seller can own multiple stores.
Only approved sellers can sell products.
Each store must have a unique slug.
Sellers can manage only their own stores.
6. Products & Categories
Tables
categories
products
product_images
product_variants
ER Diagram
mermaid
erDiagram
    CATEGORIES o|--o{ CATEGORIES : parent
    CATEGORIES ||--o{ PRODUCTS : contains
    STORES ||--o{ PRODUCTS : lists
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has

    CATEGORIES {
        uuid id PK
        uuid parent_id FK
        string name
        string slug
        string description
        boolean is_active
    }

    PRODUCTS {
        uuid id PK
        uuid store_id FK
        uuid category_id FK
        string name
        string slug
        string description
        string sku
        decimal price
        decimal compare_at_price
        string status
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        string storage_key
        string image_url
        int position
        string alt_text
    }

    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        string sku
        json attributes
        decimal price
        string status
    }

Example Product Variant

A shirt can have different sizes and colors.

json
{
  "color": "Black",
  "size": "L"
}

Business Rules
A store can have multiple products.
A category can contain multiple products.
Categories support parent-child relationships.
Products can have multiple images.
Products can have multiple variants.
Product SKUs should be unique within their defined scope.
Historical product details must be preserved in order items.
7. Inventory Management
Tables
inventory
inventory_reservations
inventory_movements
ER Diagram
mermaid
erDiagram
    PRODUCTS ||--o{ INVENTORY : tracks
    PRODUCT_VARIANTS o|--o{ INVENTORY : tracks
    PRODUCTS ||--o{ INVENTORY_RESERVATIONS : reserved
    PRODUCT_VARIANTS o|--o{ INVENTORY_RESERVATIONS : reserved
    PRODUCTS ||--o{ INVENTORY_MOVEMENTS : records
    ORDERS o|--o{ INVENTORY_RESERVATIONS : associated

    INVENTORY {
        uuid id PK
        uuid product_id FK
        uuid product_variant_id FK
        int available_quantity
        int reserved_quantity
        timestamp updated_at
    }

    INVENTORY_RESERVATIONS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid product_variant_id FK
        int quantity
        string status
        timestamp expires_at
        timestamp created_at
    }

    INVENTORY_MOVEMENTS {
        uuid id PK
        uuid product_id FK
        int quantity_change
        string movement_type
        string reference_type
        uuid reference_id
        timestamp created_at
    }

Inventory Formula
text
Available Stock = On Hand Stock - Reserved Stock


Example:

text
On Hand Stock = 100
Reserved Stock = 20

Available Stock = 80

Business Rules
Stock cannot become negative.
Inventory reservations must expire automatically.
Confirmed orders must consume reserved stock.
Cancelled orders must release reserved stock.
Inventory movements should provide an audit trail.
Use database transactions to prevent overselling.
8. Shopping Cart
Tables
carts
cart_items
ER Diagram
mermaid
erDiagram
    USERS ||--o| CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : added
    PRODUCT_VARIANTS o|--o{ CART_ITEMS : selected

    CARTS {
        uuid id PK
        uuid user_id FK
        timestamp created_at
        timestamp updated_at
    }

    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid product_id FK
        uuid product_variant_id FK
        int quantity
        timestamp created_at
    }

Business Rules
One cart per customer.
A cart can contain multiple products.
Cart quantity must be greater than zero.
Product availability must be checked during checkout.
Never trust prices submitted by the frontend.
9. Order Management
Tables
orders
suborders
order_items
order_events
ER Diagram
mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ SUBORDERS : contains
    SELLER_PROFILES ||--o{ SUBORDERS : receives
    STORES ||--o{ SUBORDERS : fulfills
    SUBORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : referenced
    PRODUCT_VARIANTS o|--o{ ORDER_ITEMS : referenced
    ORDERS ||--o{ ORDER_EVENTS : tracks
    SUBORDERS o|--o{ ORDER_EVENTS : tracks

    ORDERS {
        uuid id PK
        string order_number UK
        uuid user_id FK
        decimal subtotal
        decimal shipping_total
        decimal tax_total
        decimal discount_total
        decimal grand_total
        string currency
        string status
        json shipping_address
        json billing_address
        timestamp created_at
    }

    SUBORDERS {
        uuid id PK
        uuid order_id FK
        uuid seller_id FK
        uuid store_id FK
        decimal subtotal
        decimal shipping_total
        decimal tax_total
        decimal commission_amount
        decimal seller_net_amount
        string status
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid suborder_id FK
        uuid product_id FK
        uuid product_variant_id FK
        string product_name_snapshot
        string sku_snapshot
        decimal unit_price
        int quantity
        decimal tax_amount
        decimal discount_amount
        decimal total_amount
    }

    ORDER_EVENTS {
        uuid id PK
        uuid order_id FK
        uuid suborder_id FK
        string event_type
        string previous_status
        string new_status
        uuid actor_id FK
        json metadata
        timestamp created_at
    }

Understanding Suborders

Suppose a customer purchases three products:

Product	Seller
Laptop	Seller A
Shirt	Seller B
Shoes	Seller A

The marketplace creates:

text
                 CUSTOMER ORDER
                       |
             ┌─────────┴─────────┐
             |                   |
             ▼                   ▼
         SUBORDER A           SUBORDER B
          Seller A             Seller B
             |                   |
       ┌─────┴─────┐             |
       ▼           ▼             ▼
     Laptop      Shoes         Shirt


One customer order can contain multiple seller suborders.

Business Rules
Every order belongs to one customer.
Every suborder belongs to one seller and one store.
One order can contain multiple suborders.
Product details must be snapshotted.
Sellers can access only their own suborders.
Order status changes must be recorded in order_events.
Never delete historical orders.
10. Payments & Refunds
Tables
payments
refunds
ER Diagram
mermaid
erDiagram
    ORDERS ||--o{ PAYMENTS : has
    ORDERS ||--o{ REFUNDS : has
    PAYMENTS ||--o{ REFUNDS : generates

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        string provider
        string provider_order_id
        string provider_payment_id
        decimal amount
        string currency
        string status
        string idempotency_key
        decimal refunded_amount
        decimal refund_pending_amount
        timestamp created_at
        timestamp updated_at
    }

    REFUNDS {
        uuid id PK
        uuid payment_id FK
        uuid order_id FK
        decimal amount
        string reason
        string provider_refund_id
        string status
        timestamp created_at
    }

Example Payment Flow
text
                  ORDER
                    |
                    ▼
                 PAYMENT
                    |
          ┌─────────┴─────────┐
          |                   |
          ▼                   ▼
        FAILED             SUCCEEDED
                              |
                              ▼
                           REFUNDS
                              |
                    ┌─────────┴─────────┐
                    |                   |
                    ▼                   ▼
                 REFUND 1            REFUND 2
                  ₹1,000               ₹500

Business Rules
One order can have multiple payment attempts.
Only verified payment captures count as successful.
Multiple partial refunds are supported.
Total successful and pending refunds cannot exceed captured payment.
Payment webhook processing must be idempotent.
Payment status and order status must remain separate.
11. Financial Accounting
Tables
commission_rules
seller_ledger_entries
payouts
ER Diagram
mermaid
erDiagram
    CATEGORIES o|--o{ COMMISSION_RULES : defines
    SELLER_PROFILES ||--o{ SELLER_LEDGER_ENTRIES : owns
    SUBORDERS o|--o{ SELLER_LEDGER_ENTRIES : generates
    SELLER_PROFILES ||--o{ PAYOUTS : receives
    PAYOUTS o|--o{ SELLER_LEDGER_ENTRIES : records

    COMMISSION_RULES {
        uuid id PK
        uuid category_id FK
        decimal rate_percentage
        decimal fixed_fee
        timestamp effective_from
        timestamp effective_until
        boolean is_active
    }

    SELLER_LEDGER_ENTRIES {
        uuid id PK
        uuid seller_id FK
        uuid suborder_id FK
        uuid payout_id FK
        string entry_type
        decimal amount
        string currency
        uuid reference_id
        timestamp created_at
    }

    PAYOUTS {
        uuid id PK
        uuid seller_id FK
        decimal amount
        string currency
        string status
        string provider_reference
        timestamp requested_at
        timestamp processed_at
    }

Example Financial Calculation
text
Product Subtotal       ₹5,000
Marketplace Commission 10%
Commission              ₹500

Seller Earnings        ₹4,500

Example Ledger
Entry	Amount
Sale credit	+5,000
Commission debit	-500
Refund debit	-200
Payout debit	-1,000
Remaining balance	3,300
Business Rules
Use DECIMAL for all monetary values.
Never modify historical ledger entries.
Create adjustment entries for corrections.
Seller balances must be calculated from ledger entries.
Payouts must not exceed available seller balances.
Commission rules must preserve historical calculations.
Use idempotency to prevent duplicate financial postings.
12. Other Entities
Tables
addresses
shipments
shipment_events
reviews
wishlists
wishlist_items
notifications
coupons
coupon_redemptions
disputes
audit_logs
ER Diagram
mermaid
erDiagram
    USERS ||--o{ ADDRESSES : saves
    USERS ||--o| WISHLISTS : owns
    WISHLISTS ||--o{ WISHLIST_ITEMS : contains
    PRODUCTS ||--o{ WISHLIST_ITEMS : added

    USERS ||--o{ REVIEWS : writes
    PRODUCTS ||--o{ REVIEWS : receives

    USERS ||--o{ NOTIFICATIONS : receives

    COUPONS ||--o{ COUPON_REDEMPTIONS : used
    USERS ||--o{ COUPON_REDEMPTIONS : redeems
    ORDERS ||--o{ COUPON_REDEMPTIONS : applies

    SUBORDERS ||--o{ SHIPMENTS : ships
    SHIPMENTS ||--o{ SHIPMENT_EVENTS : tracks

    ORDERS ||--o{ DISPUTES : receives
    USERS ||--o{ DISPUTES : raises
    SELLER_PROFILES ||--o{ DISPUTES : involved

    USERS o|--o{ AUDIT_LOGS : performs

    ADDRESSES {
        uuid id PK
        uuid user_id FK
        string full_name
        string phone
        string line1
        string line2
        string city
        string state
        string postal_code
        string country
        boolean is_default
    }

    SHIPMENTS {
        uuid id PK
        uuid suborder_id FK
        string tracking_number
        string carrier
        string status
        timestamp shipped_at
        timestamp delivered_at
    }

    SHIPMENT_EVENTS {
        uuid id PK
        uuid shipment_id FK
        string status
        string location
        string description
        timestamp event_time
    }

    REVIEWS {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        int rating
        string comment
        timestamp created_at
    }

    WISHLISTS {
        uuid id PK
        uuid user_id FK
        timestamp created_at
    }

    WISHLIST_ITEMS {
        uuid id PK
        uuid wishlist_id FK
        uuid product_id FK
        timestamp created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        string type
        string title
        string message
        timestamp read_at
    }

    COUPONS {
        uuid id PK
        string code UK
        string discount_type
        decimal discount_value
        decimal min_order_amount
        decimal max_discount
        int usage_limit
        int per_user_limit
        timestamp expiry
    }

    COUPON_REDEMPTIONS {
        uuid id PK
        uuid coupon_id FK
        uuid user_id FK
        uuid order_id FK
        decimal discount_amount
        timestamp created_at
    }

    DISPUTES {
        uuid id PK
        uuid order_id FK
        uuid user_id FK
        uuid seller_id FK
        string status
        string reason
        string description
        string resolution
        timestamp created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        string action
        string entity_type
        uuid entity_id
        json metadata
        timestamp created_at
    }

Business Rules
Customers can save multiple addresses.
A customer has one wishlist.
A wishlist can contain multiple products.
Customers can review purchased products.
One suborder can have multiple shipments.
Every shipment can have multiple tracking events.
Coupons must respect usage limits and expiry dates.
Disputes must be linked to valid customer orders and sellers.
Audit logs should be append-only.
13. Complete Order Lifecycle

This is one of the most important workflows in the marketplace.

mermaid
flowchart TD
    A[Customer Browses Products]
    B[Add Products to Cart]
    C[Proceed to Checkout]
    D[Validate Cart and Prices]
    E[Calculate Tax, Shipping and Discounts]
    F[Create Order]
    G[Create Seller Suborders]
    H[Reserve Inventory]
    I[Initiate Payment]

    J{Payment Successful?}

    K[Mark Order Confirmed]
    L[Record Payment]
    M[Create Order Events]
    N[Seller Processes Suborder]
    O[Create Shipment]
    P[Update Tracking]
    Q[Deliver Products]
    R[Update Order Status]
    S[Release or Consume Inventory Reservation]

    T[Payment Failed]
    U[Allow Payment Retry or Expire Order]

    A --> B --> C --> D --> E --> F
    F --> G --> H --> I --> J

    J -->|Yes| K
    K --> L --> M --> N --> O --> P --> Q --> R --> S

    J -->|No| T --> U


Important: Inventory reservation, payment confirmation, and order confirmation need coordinated state transitions. Do not assume a payment failure or timeout automatically means the provider did not capture funds.

14. Seller Financial Lifecycle
mermaid
flowchart TD
    A[Customer Places Order]
    B[Payment Successfully Captured]
    C[Seller Receives Suborder]
    D[Seller Processes Order]
    E[Order Delivered]
    F[Calculate Marketplace Commission]
    G[Create Seller Ledger Entries]
    H[Seller Earnings Become Eligible]
    I[Seller Requests Payout]
    J[Validate Available Balance]
    K[Reserve Payout Amount]
    L[Initiate Provider Transfer]
    M{Transfer Successful?}
    N[Record Payout Debit]
    O[Mark Payout Completed]
    P[Release Reserved Amount]
    Q[Mark Payout Failed]

    A --> B --> C --> D --> E --> F --> G --> H
    H --> I --> J --> K --> L --> M
    M -->|Yes| N --> O
    M -->|No| P --> Q

15. Important Database Design Principles
Principle	Implementation
Primary Keys	UUID
Foreign Keys	PostgreSQL relations
Money	DECIMAL
Flexible Attributes	JSONB
Timestamps	TIMESTAMPTZ
Password Security	Argon2id or bcrypt
Authorization	RBAC
Inventory Safety	Database constraints and transactions
Financial History	Immutable ledger
Historical Orders	Snapshot fields
Payment Safety	Idempotency
Auditability	Append-only audit logs
Product Deletion	Soft deletion
Query Performance	Appropriate indexes
16. Recommended Backend Folder Structure
text
src/
│
├── modules/
│   │
│   ├── auth/
│   ├── users/
│   ├── roles/
│   ├── sessions/
│   │
│   ├── sellers/
│   ├── stores/
│   │
│   ├── categories/
│   ├── products/
│   ├── product-images/
│   ├── product-variants/
│   │
│   ├── inventory/
│   ├── inventory-reservations/
│   ├── inventory-movements/
│   │
│   ├── cart/
│   │
│   ├── orders/
│   ├── suborders/
│   ├── order-items/
│   ├── order-events/
│   │
│   ├── payments/
│   ├── refunds/
│   │
│   ├── accounting/
│   ├── commission-rules/
│   ├── seller-ledger/
│   ├── payouts/
│   │
│   ├── addresses/
│   ├── shipping/
│   ├── reviews/
│   ├── wishlist/
│   ├── notifications/
│   ├── coupons/
│   ├── disputes/
│   └── audit-logs/
│
├── common/
│   ├── guards/
│   ├── decorators/
│   ├── filters/
│   ├── interceptors/
│   └── utilities/
│
├── config/
│
├── database/
│   └── prisma/
│
└── main.ts

17. Recommended GitHub Documentation Structure

Keep your documentation organized separately from your source code.

text
project-root/
│
├── docs/
│   │
│   ├── README.md
│   │
│   ├── database/
│   │   ├── DATABASE_ARCHITECTURE.md
│   │   ├── ENTITY_RELATIONSHIPS.md
│   │   ├── DATABASE_CONSTRAINTS.md
│   │   └── DATABASE_MIGRATIONS.md
│   │
│   ├── modules/
│   │   ├── AUTHENTICATION.md
│   │   ├── SELLER_MANAGEMENT.md
│   │   ├── PRODUCT_MANAGEMENT.md
│   │   ├── INVENTORY.md
│   │   ├── ORDER_MANAGEMENT.md
│   │   ├── PAYMENTS.md
│   │   ├── FINANCIAL_ACCOUNTING.md
│   │   └── SHIPPING.md
│   │
│   ├── workflows/
│   │   ├── CHECKOUT_FLOW.md
│   │   ├── PAYMENT_FLOW.md
│   │   ├── REFUND_FLOW.md
│   │   └── SELLER_PAYOUT_FLOW.md
│   │
│   └── architecture/
│       ├── SYSTEM_ARCHITECTURE.md
│       └── BACKEND_STRUCTURE.md
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│
└── README.md

18. Final Database Summary

Your marketplace currently has 34 core tables.

Module	Number of Tables
Authentication & RBAC	4
Seller & Store	2
Products & Categories	4
Inventory	3
Cart	2
Orders	4
Payments & Refunds	2
Financial Accounting	3
Other Entities	10
Total	34
Future Tables to Consider

These are not included in the initial 34 tables but would be useful as the marketplace grows:

Table	Purpose
payment_webhook_events	Payment webhook processing
payment_transactions	Capture, authorization and reversal history
seller_payout_accounts	Seller bank/payment details
seller_documents	Seller verification documents
product_attributes	Structured product specifications
product_attribute_values	Product attribute values
notification_templates	Reusable notification templates
return_requests	Product return management
return_items	Individual returned products
financial_accounts	Double-entry accounting accounts
financial_transactions	Financial transaction headers
financial_transaction_entries	Debit and credit entries
coupon_store_restrictions	Store-specific coupon eligibility
Conclusion

The marketplace database is organized around nine core business modules:

Authentication and access control.
Seller and store management.
Product and category management.
Inventory management.
Shopping cart.
Order management.
Payments and refunds.
Financial accounting.
Supporting marketplace entities.

The architecture supports multiple sellers, multiple stores, independent seller orders, inventory reservations, partial refunds, seller commissions, financial ledgers, and seller payouts.

Architecture principle: PostgreSQL is the source of truth for business data, Prisma manages database access, and backend services enforce business rules and authorization.