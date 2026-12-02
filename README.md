# Margin — The College Register

Students and faculty sign a register with a few honest lines. Anyone who knows `/view` can browse every entry; opening one shows a cat standing in for that person.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase

```
fields.ts               form fields (= database columns)
supabase.ts             Supabase client + list query
supabase.sql            tables + Row Level Security
app/                    pages (Next.js needs this folder)
  layout.tsx            fonts, page frame, footer
  globals.css           the whole design (Tailwind + hand-written styles)
  nav.tsx               top bar
  page.tsx              /  → pick a role, fill the form, see the stamp
  icon.svg              favicon
  view/
    layout.tsx          /view nav
    page.tsx            /view → everyone, filters, search
    client.tsx          list UI + the cat photo
    loading.tsx, error.tsx
    [role]/[id]/page.tsx  /view/student/3 → one person, with cat
public/                 images and sounds (create it when you add files)
```

## 1. Create the database

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste everything in [`supabase.sql`](supabase.sql), and click **Run**.

## 2. Add your keys

1. In Supabase, open **Project Settings → API**.
2. Copy the **Project URL** and the **anon public** key into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

3. Run it:

```
npm install
npm run dev
```

Open http://localhost:3000, sign once, then visit http://localhost:3000/view.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repository (`margin-design.html` is the original static design and can stay or go).
2. On [vercel.com](https://vercel.com), click **Add New → Project** and import that repository.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the same values.
4. Click **Deploy**. Your shareable link is shown when it finishes (`https://<name>.vercel.app`).

## Cats and sounds

Drop files into these folders inside `public/` (any names, spaces are fine):

| Folder | Used for |
|---|---|
| `public/success sounds/` | one plays at random after a successful submit |
| `public/success images/` | one shows at random on the "SIGNED!" screen |
| `public/sad sounds/` | one plays at random when lines are blank or saving fails |
| `public/cat photos/` | profile pictures on `/view/...` (each person always gets the same cat) |
| `public/error.jpg` | the cat in the error pop-up |

`media.mjs` lists these folders into `media.json` every time you run `npm run dev` or `npm run build`, so new files are picked up automatically.

## Privacy note

The anon key can insert and read entries, so anyone with the `/view` link can read every entry. Nobody can edit or delete entries through the site. Do that from the Supabase dashboard (**Table Editor**).
