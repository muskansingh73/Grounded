# Grounded — Coffee Bean E-commerce Frontend

A React (Vite) frontend for a coffee bean website in a beige / brown / olive
palette, built from plain component files you can drop into your own project
or extend.

## Structure

```
src/
  App.jsx                    - shared layout (Header/Footer) + routes
  index.css                  - design tokens (colors, type, buttons)
  data/products.js           - full product catalog (`featured: true` = homepage picks)
  pages/
    HomePage.jsx              - "/"      the full landing page (all 7 sections)
    ShopPage.jsx / .css       - "/shop"  products-only page with category filter pills
  components/
    Header.jsx / .css        - sticky nav: Shop, Categories dropdown, our story, contact, login/register, cart
    Hero.jsx / .css          - animated coffee-cup + floating-bean banner with CTA
    FeaturedProducts.jsx/.css- homepage "Our Favorites" grid (4 featured products) + link to /shop
    ProductCard.jsx / .css   - single product card, icon varies by coffee type
    OurStory.jsx / .css      - brand story banner
    PromoBanner.jsx / .css   - "farm to press" process + subscription banner
    ContactUs.jsx / .css     - contact form + details
    Footer.jsx / .css        - footer with newsletter signup
```

## Routes

- `/` — the full landing page (hero, favorites, story, promo, contact)
- `/shop` — every product in the catalog, with pills to filter by coffee type
  (`/shop?category=Espresso`, etc. — the Header's Categories dropdown links here)

## Run it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Notes

- All illustrations (coffee cup, steam, beans, bag icon) are hand-built inline
  SVG — no external image dependencies, so it runs immediately with no
  broken image links.
- Swap `src/data/products.js` for a real API call when you're ready to wire
  up inventory.
- `Header`, `ContactUs` and `Footer` have working local state (mobile menu,
  dropdown, form submit) but no backend — hook up your auth/cart/email
  endpoints where noted in the code comments.
- Colors, spacing and type scale all live in `src/index.css` as CSS
  variables — change the palette in one place and it cascades everywhere.
