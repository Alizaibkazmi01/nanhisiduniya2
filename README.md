# Nanhi Si Duniya

A simple online shop for baby clothes, shoes, health care and mother care products.

**Shop address:** Purani Mandi, Kambo Ka Pul, Saharanpur, 247001

## What the website can do
- Browse products, search, and filter by category, baby age and price
- Product pages with a size guide for clothes
- Shopping cart that remembers items after a page refresh
- Checkout that sends the order to the shop on WhatsApp
- Pay by UPI (QR code) or Cash on Delivery
- Works well on mobile phones

## How it is built
Plain HTML, CSS and JavaScript only. There is nothing to install.
To preview it, open `index.html` in a web browser.

## Folder guide
| Path | What it is |
|------|-----------|
| `index.html`, `shop.html`, `product.html`, `cart.html`, `about.html`, `contact.html` | The pages |
| `css/style.css` | Colours, fonts and layout |
| `js/products.js` | Shop settings (phone, UPI ID) and the product list. Edit this to change products or prices |
| `js/main.js` | Cart, search, checkout and other features |
| `images/` | Product photos and the UPI QR code |
| `PROJECT_BRIEF.md` | The plan this website was built from |

## How to add a product
1. Put the photo in the `images/` folder.
2. Open `js/products.js` and copy one product line.
3. Change the name, price, category, age and image file name. Keep each `id` unique.
