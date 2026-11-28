# DealHawk — Real Black Friday & Cyber Monday Deals, Checked Live

A deal finder of real Black Friday and Cyber Monday 2026 deals. Every price was read at its store or in a deals source that names the store, on 28 November 2026 — each deal card says where its price was read and when.

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Ohjangbum/mf-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Ohjangbum/mf-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

## The site

A static site in `app/` (no build step, no network requests at runtime) with:

- **Verified deals** — each with product, store, sale price, usual price, discount, a store link, and the time and source where its price was checked.
- **An honest verdict on every deal** — TRUE DEAL (lowest price we have seen), STRONG DEAL, GOOD DEAL, or ROUTINE SALE — computed from the discount and what the source said when the price was checked.
- **Working search and filters** — by category, store, and discount (25%+, 40%+, 50%+), plus sorting by biggest discount, best verdict, price, or name.
- **A page per deal** (`#/deal/<id>`) with the full price breakdown and the same product at another store when it is listed twice.
- **A phone layout** that works at 390px wide.

## How deals were checked

Each deal was found and checked by the maker’s agent on 28 November 2026: the sale price and the usual price were read at the store itself or in a deals source that names the store (Popular Science, Bob Vila, CNN Underscored, Wirecutter, Tom’s Guide, and similar roundups). A deal is listed only if a real store or source showed that price when it was checked. Discounts are computed from the two prices shown. See the footer of the site for the full method note.

## Run it

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (see `main.ts`).
