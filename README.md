# SmartShop

ហាងលក់ទំនិញអនឡាញ (ទំព័រ static – HTML / CSS / JavaScript) ដំណើរការលើ **GitHub Pages** បានភ្លាមៗ។

## រចនាសម្ព័ន្ធ

| ឯកសារ / ថត | តួនាទី |
|---|---|
| `index.html` | ទំព័រដើម (GitHub Pages ត្រូវការឈ្មោះនេះ) |
| `products.html`, `product.html` | ផលិតផលទាំងអស់ + ទំព័រលម្អិតផលិតផល |
| `electronics.html` `technology.html` `clothing.html` `shoes.html` `watches.html` `home-decor.html` `daily-needs.html` `vehicles.html` | ទំព័រប្រភេទទំនិញ |
| `about.html` `services.html` `news.html` `contact.html` | ព័ត៌មានក្រុមហ៊ុន |
| `cart.html` | កន្ត្រក + បញ្ជាទិញ |
| `login.html` | ចូល / ចុះឈ្មោះគណនី (សាកល្បង) |
| `data.html` | **កន្លែងទុកទិន្នន័យ** – មើល លុប ទាញយក/នាំចូល JSON |
| `data/store-data.js` | ទិន្នន័យផលិតផល ប្រភេទ និងព័ត៌មានហាង (កែនៅទីនេះ) |
| `assets/css/style.css` | រចនាបថរួម |
| `assets/js/app.js` | menu bar, ផលិតផល, កន្ត្រក, storage |
| `assets/js/auth.js` | ចូល/ចុះឈ្មោះ |
| `.nojekyll`, `404.html` | សម្រាប់ GitHub Pages |

**Menu bar** ត្រូវបានបង្កើតនៅកន្លែងតែមួយ (`renderHeader()` ក្នុង `assets/js/app.js`) ហើយបង្ហាញជាប់ខាងលើគ្រប់ទំព័រ។ បើចង់បន្ថែមតំណ សូមកែនៅទីនោះតែម្តង។

## បន្ថែម / កែផលិតផល
បើក `data/store-data.js` ហើយបន្ថែមវត្ថុថ្មីក្នុង `products`:

```js
{ "id": 229, "name": "ឈ្មោះផលិតផល", "price": 25, "cat": "electronics", "img": "https://.../image.jpg" }
```
`cat` ត្រូវតែជាមួយក្នុង៖ `electronics, tech, clothing, shoes, watches, decor, daily, vehicles` ។ `id` មិនត្រូវស្ទួនគ្នាទេ។

## Push ទៅ GitHub ហើយបើក Pages
```bash
git add -A
git commit -m "Restructure site for GitHub Pages"
git push origin main
```
បន្ទាប់មកនៅ GitHub៖ **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**។
ចាំ ១–២ នាទី គេហទំព័រនឹងនៅ `https://<username>.github.io/<repo>/` ។

## អំពីទិន្នន័យ
ទិន្នន័យ (កន្ត្រក ការបញ្ជាទិញ សារ បញ្ជីចូលចិត្ត គណនី) រក្សាទុកក្នុង **localStorage របស់ browser អ្នកប្រើ** ប៉ុណ្ណោះ – មិនចែករំលែករវាងឧបករណ៍ ហើយម្ចាស់ហាងមិនអាចឃើញរបស់អតិថិជនទេ។ ប្រសិនបើចង់បាន database ពិតប្រាកដ (អតិថិជនទាំងអស់ចូលរួមគ្នា) ត្រូវភ្ជាប់ backend ដូចជា Firebase ឬ Supabase។
គណនីចូលក្នុងគេហទំព័រនេះគ្រាន់តែជាគំរូសាកល្បង មិនមែនសុវត្ថិភាពពិតទេ។
