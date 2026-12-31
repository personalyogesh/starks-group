# club-kit

Interactive parts shared by club websites. It needs React, Tailwind CSS v4 and `lucide-react`, and knows
nothing about routers, image loaders or any one club.

| Export | Use |
| --- | --- |
| `SeasonExplorer` | Homepage opener: choose a season by its shirt |
| `MatchCentre` | Next match, fixtures, results, form, team filter, calendar files |
| `PhotoGallery` | Year filter, grid and full-screen viewer; the page owns which photo is open |
| `EnquiryForm` | Topic-based form that opens the visitor's email app |
| `useClubFeed` | Approved content from the My Cricket 360 public API |

## Using it for another club (for example Starks, on Next.js)

1. Copy this folder and import `club-kit.css` in the global stylesheet.
2. Set the colours, for light and dark: `--club-primary`, `--club-deep`, `--club-accent`, `--club-link`,
   `--club-heading`, `--club-tint`.
   Optional: `--club-gutter`, if the site's page padding isn't 1.5rem/2rem.
3. Forward `/mc360/v1/public/:path*` to `https://mycricket360-api.onrender.com/v1/public/:path*`
   (`rewrites()` in the Next.js config).
4. Call `useClubFeed({ baseUrl: '/mc360', slug: 'starks' })`.
5. Pass the club's name, result names, seasons and enquiry topics as props.
