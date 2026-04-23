# CLAUDE.md — Leader Computers Online Store
> https://marshallleader.github.io/Leader-Online/

## Project Overview

This is a single-page application (SPA) for **Leader Computers**, Australia's largest PC manufacturer. It is a product catalogue and order-routing site that allows users to browse, filter, customise, and submit orders for Leader-brand computers via authorised resellers. The site does not process payments directly; all purchases are finalised through local Leader resellers who contact the customer after order submission.

---

## Brand Identity

- **Company:** Leader Computers Pty Ltd
- **Tagline:** Australia's Largest PC Manufacturer
- **Positioning:** 100% Australian-owned, locally manufactured, IT-channel focused
- **Key Value Props:**
  - Proudly Australian Owned & Manufactured
  - 1,000+ products available from authorised resellers
  - Australia-wide onsite warranty (up to 5 years)
  - Fully customisable & configurable builds
  - Official Microsoft Partner — Copilot+ PC range
- **Social Presence:** Facebook, Twitter/X, Instagram, LinkedIn, YouTube

---

## Site Architecture (Hash-based Routing)

| Route | Description |
|---|---|
| `/#/` | Homepage / Main catalogue |
| `/#/product/:sku` | Product detail & customisation page |
| `/#/resellers` | Order submission form (reseller routing) |
| `/#/support` | Support page (device drivers + contact form) |

External links:
- Reseller Portal: `https://web.leadersystems.com.au/become-a-reseller/`
- AI/Copilot+ info: `https://leadermarketing.com.au/aileaderpc/`
- Leader Expo registration: `https://leaderexpo.com.au/#register`

---

## Navigation Structure

### Header Nav
- **Featured** — scrolls/routes to homepage hero/featured section
- **Products** — scrolls/routes to product catalogue
- **Become a Reseller** — opens external reseller portal
- **Support** — routes to `/#/support`
- **Contact Us** — routes to `/#/support`
- **Search bar** — live product search (`Search products...` placeholder)
- **Cart icon** — shows cart item count; routes to `/#/resellers` checkout flow

### Category Tabs (Header + Product Section)
- Notebooks
- 2-in-1's
- Mini PCs
- Corporate
- PC Stick
- All-in-Ones

---

## Homepage Sections

### 1. Hero Carousel
Five rotating hero slides:
1. **Latest Release** — "Energize Your Business Anywhere." — Business notebooks
2. **Gaming** — "Elite Performance for Gaming." — Resistance RTX 40 Series laptops
3. **Proudly Australian** — "Australian Made, National Support." — Warranty & local manufacturing
4. **Events** — "Leader Expo 2026." — Annual IT channel event (links to leaderexpo.com.au)
5. **Partnership** — "Become a Reseller." — Reseller network recruitment

### 2. Trust Badges Strip
- 100% Australian Owned Manufacturer
- 1,000+ Available From Authorised Resellers
- Peace Of Mind With Australia Wide Onsite Warranty
- Customise & Configure To Suit Your Needs

### 3. Copilot+ PC Feature Block
- Official Microsoft Partner badge
- Highlights next-gen Copilot+ PC range with AI capabilities, all-day battery, and NPU performance

### 4. Product Catalogue
- Category tab switcher
- Sidebar filter panel (Price, RAM, CPU Series, Graphics)
- Product card grid

---

## Product Catalogue & Filtering

### Filter Options
| Filter | Values |
|---|---|
| Max Price | Slider: $500 – $5,000 |
| RAM | All / 4GB / 8GB / 16GB |
| CPU Series | All / Core i3 / Core i5 / Core i7 / Core Ultra / Celeron |
| Graphics | All / RTX 4050 / RTX 4060 / RTX 4070 / Integrated |

### Product Card Elements
Each card displays: product image, Compare toggle, SKU code, product name, RRP (inc. GST), 4 key spec highlights, **Customize** button, **Add to Cart** button.

---

## Product Catalogue — Full Range

### Notebooks
| SKU | Name | Price |
|---|---|---|
| SCE4-B1-C4P | Breeze SCE4-B1 Pro Notebook | $449 |
| SCE5-H1-C4P | 15.6" Companion SCE5-H1 Notebook | $499 |
| SCE5-H1-C8P | 15.6" Companion SCE5-H1 Notebook | $599 |
| SCU6-C1-U5H | 16" AI Companion SCU6-C1 | $2,199 |
| SCU6-C1-U5P | 16" AI Companion SCU6-C1 | $2,299 |
| SCU6-C1-U7H | 16" AI Companion SCU6-C1 | $2,599 |
| SCU6-C1-U7P | 16" AI Companion SCU6-C1 | $2,699 |
| SRS-R45-15V1 | Resistance VR Striker R45 V1 (Gaming) | $2,599 |

### 2-in-1's (Tablets)
| SKU | Name | Price |
|---|---|---|
| TBL-10W5PRO | 10.5" Tablet 10W5PRO | $499 |

### Mini PCs
| SKU | Name | Price |
|---|---|---|
| SN15-i5 | SN15 i5 Corporate mini-PC | $1,499 |
| SN15-i7 | SN15 i7 Corporate mini-PC | $1,699 |

### Corporate (Slim Desktops)
| SKU | Name | Price |
|---|---|---|
| SS45-I5 | Corporate S45 i5 Slim Desktop | $2,099 |
| SS45-I7 | Corporate S45 i7 Slim Desktop | $2,399 |

### PC Stick
| SKU | Name | Price |
|---|---|---|
| SC8-PRO | PC Stick SC8-PRO | $399 |

### All-in-Ones
| SKU | Name | Price |
|---|---|---|
| SV244-I5H | 23.8" Visionary 244 i5 All-In-One | $1,349 |
| SV244-I5P | 23.8" Visionary 244 i5 Pro All-In-One | $1,449 |
| SV274-I5H | 27" Visionary 274 i5 All-In-One | $1,449 |
| SV274-I5P | 27" Visionary 274 i5 Pro All-In-One | $1,549 |
| SV274-I7H | 27" Visionary 274 i7 All-In-One | $1,649 |
| SV274-I7P | 27" Visionary 274 i7 Pro All-In-One | $1,749 |

---

## Product Detail Page (`/#/product/:sku`)

### Layout
- **Back to Catalog** button
- Product image (with thumbnail navigation)
- **Customise panel** (left sidebar)
- Product name, SKU, RRP, key specs, availability note
- **Compare this product** toggle
- **Close Customization** / **Add to Cart** buttons
- Two tabs: **Product Details** | **Technical Specification**
- Marketing content sections below

### Customisation Options (example: SCE4-B1-C4P)
| Option | Choices |
|---|---|
| RAM | 16GB DDR5 (base) / 32GB DDR5 (+$200) / 64GB DDR5 (+$500) |
| Storage | 512GB NVMe SSD (base) / 1TB NVMe SSD (+$150) / 2TB NVMe SSD (+$350) |
| OS | Windows 11 Home / Windows 11 Professional |

- **Apply Configuration** button recalculates the displayed price.

### Technical Specification Tab (example: SCE4-B1-C4P)
- Processor: Intel® Celeron® N4020C
- Memory: 16GB DDR5
- Storage: 512GB NVMe SSD
- Graphics: Intel® UHD Graphics 600
- Display: 14" TN HD 1366×768
- Ports: 2× USB 3.0, 1× DC, 1× 3.5mm headphone jack, 1× 3.5mm microphone jack, 1× Standard HDMI Type-A, 1× Kensington lock
- Card Reader: TF Card Reader
- Connectivity: Dual Band Wi-Fi AC + Bluetooth 5.0
- Battery: Up to 8 hours (7.4V, 5000mAh)
- Weight: 1.4 kg
- Dimensions: 329.1 × 216.7 × 18.7 mm
- OS: Windows 11 Professional
- Warranty: 1 Year Onsite

### Product Detail Marketing Sections
1. Hero tagline block ("The Future of Australian Computing.")
2. Performance block (processor & memory highlights)
3. Display quality block (panel specs)
4. Warranty & production block (onsite warranty, local assembly, burn-in testing)
5. "The Leader Advantage" block (Nationwide Support, Local Expertise, Rapid Deployment)

---

## Order Flow (`/#/resellers`)

Orders are **not** processed directly on-site. The flow is:
1. User customises a product → clicks **Add to Cart**
2. Cart routes to `/#/resellers`
3. User sees their configured selection with total estimated RRP
4. User fills in the **Order Details** form:
   - First Name, Last Name
   - Email Address
   - Phone Number
   - Postcode
   - Delivery Address
5. Clicks **Place Order via Reseller**
6. Order is routed to the nearest local Leader reseller, who contacts the customer to finalise the purchase.

> "Your order will be sent to your nearest local Leader reseller. They will contact you to finalize the purchase."

---

## Support Page (`/#/support`)

### Device Drivers Section
Sidebar with product categories:
- All In One
- Corporate PC / NUC
- Desktops
- Notebooks
- Tablets
- PC on Stick
- Small Form Factor
- Resistance Gaming

Select a category to view available drivers and software downloads.

### Contact Support Form
Fields: Department (Sales / Service Support), Full Name, Email Address, Device Model, Serial Number, Post Code, Your Message → **Send Inquiry**

---

## Footer

- Company description: "Australia's largest PC manufacturer, dedicated to the IT channel. Proudly Australian owned and operated."
- Social links: Facebook, Twitter/X, Instagram, LinkedIn, YouTube
- Navigation links: Featured, Products, Become a reseller, Support
- Product category links: Notebooks, 2-in-1's, Mini PCs, Corporate, PC Stick, All-in-Ones
- Reseller CTA: "Join Our National Reseller Network" → **Become A Reseller** button
- Legal: © 2026 Leader Computers. Privacy Policy | Terms of Sale | Reseller Agreement

---

## Key Notes for Claude

- This is a **hash-router SPA** — all navigation uses `#/` routes, no full page reloads.
- Products are **not sold directly** — all orders go through local authorised resellers.
- Pricing shown is **RRP inc. GST** (Australian dollars).
- Product customisation **dynamically adjusts price** based on selected RAM/storage/OS options.
- The **Compare** feature allows side-by-side product comparison (toggle on product cards and detail pages).
- The **Search bar** in the header provides live filtering of the product catalogue.
- The site targets the **B2B IT channel** — resellers, corporate buyers, and SMBs — not end consumers directly.
- Warranty: entry-level products ship with **1 Year Onsite**; the brand offers up to **5 Years Onsite** on higher-tier configurations.
- All products are **assembled in Australia** with local support and burn-in testing.