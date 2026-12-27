# ev-line-admin

EV Line-ის ადმინის პანელი. Next.js 16, TypeScript, Tailwind 4. მონაცემები `ev-line-backend`-იდან მოდის.

```bash
# 1. ბექენდი (ცალკე ტერმინალში)
cd ../ev-line-backend && npm run dev

# 2. პანელი
npm install
npm run dev
```

გახსენი `http://localhost:3000`. სადემონსტრაციო ადმინი: `500000001` / `admin123`.

თუ ბექენდი სხვა მისამართზეა, `.env.example` დააკოპირე `.env.local`-ად და შეცვალე `API_URL`.

ადმინის ტოკენი მხოლოდ `httpOnly` ქუქიშია და ბრაუზერის კოდი ვერ კითხულობს. ყველა მოთხოვნა და ფოტო Next-ის სერვერის გავლით მიდის.
