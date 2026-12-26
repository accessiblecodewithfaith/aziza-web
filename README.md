# AZIZA

The full UI for AZIZA: website, sell flow, trade tracking and the staff side. Built with Next.js and TypeScript.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The staff side is at http://localhost:3000/admin.

## Where things are

| Path | What it holds |
| --- | --- |
| `components/Mascot.tsx` | The character and his moods |
| `components/Home.tsx` | Homepage |
| `components/Sell.tsx` | Sell flow, phone steps and desktop page |
| `components/Track.tsx` | Tracking, all trade results, help form |
| `components/Admin.tsx` | All seven staff screens |
| `lib/store.ts` | Sample data and every action the screens call |
| `app/globals.css` | Colours, type, layout and motion |

## Add real card photos

Put each photo in `public/cards`, then add its path to `CARD_PHOTOS` in `components/ui.tsx`. It appears on every screen.

## Demo mode

Demo mode is on by default. It shows a notice, hides the site from search engines, and adds buttons that play the staff side. Set `NEXT_PUBLIC_DEMO=off` and redeploy only when the services below are real. That also closes `/admin` until you add a login.

## Not connected yet

This is the UI only. `lib/store.ts` keeps sample trades in the visitor's browser. Before launch, replace these with real services:

- **Server and database:** trades, rates, messages and the staff log
- **SMS:** any 6 digits pass for now
- **Bank name check and payouts:** the account name shown is a sample
- **ID checks:** no BVN or NIN is collected
- **Card codes and photos:** encrypt them on the server. They are never saved now
- **Staff login:** the staff screens are open to anyone with the link in demo mode, with sample data only
- **Limits:** the ID limit and two-person approval must also be enforced on the server
