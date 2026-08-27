# Wheel of Jira

The backlog game show. Filter your Jira tickets by project, epic, sprint, and
status; spin the big wheel; the flapper picks the next ticket and you award it
to a contestant in one click.

![The full flow: a wheel loaded with tickets as bright wedges spins under the flapper, lands on a winner, and the prize wedge card appears](docs/screenshots/spin.gif)

When the wheel stops, the winning wedge glows and your prize appears — a wedge
lifted off the wheel announcing the ticket you've won. The card's color
matches the wedge you landed on; every fourth wedge is a themed prize wedge
with scenery modeled on the show's real prizes (a Hawaii trip, A New Car, a
boat, the Million-Dollar Wedge, Gift Tag, Mystery Wedge, and the Express):

![A landed spin: the winning wedge highlighted under the flapper, with the sunset prize-wedge card showing ticket details and a Reassign prize button](docs/screenshots/winner.png)

## Setup

```bash
npm install
cp .env.example .env   # then fill in your Jira site, email, and API token
npm run dev
```

Create an API token at
<https://id.atlassian.com/manage-profile/security/api-tokens>.

The Vite dev server proxies `/jira/*` to your Jira Cloud site and injects the
Authorization header server-side — your token never reaches browser code.
Restart the dev server after changing `.env`. The app runs on port **5174**
(so it can live alongside its sibling, jira-roulette, on 5173).

## No Jira handy?

Open <http://localhost:5174/?mock=1> to play with ~40 fake tickets.

## How it works

- **Filters** build a JQL query (`POST /rest/api/3/search/jql`). The default
  status filter is "Not done" (`statusCategory IN ("To Do", "In Progress")`);
  "Refine statuses" lets you pick exact workflow statuses like *Ready for Dev*
  or *Planning*.
- **The wheel** cycles eight bright wedge colors with marquee bulbs chasing
  around the rim while it spins. The red flapper at the top calls the winner;
  the gold hub is the spin button.
- **No tickets?** That's a BANKRUPT wedge. Jira errors get LOSE A TURN.
- **Sound**: the spin clatter uses real flapper clicks sampled out of the
  show's wheel recording (`sounds/wheel-click-*.wav`), scheduled at each wedge
  boundary along the wheel's deceleration curve. The show's theme loops
  quietly underneath everything; landing rings the letter-reveal ding, an
  empty board plays the Bankrupt slide, Jira errors and failed assigns get
  the buzzer, awarding a ticket plays the puzzle-solved applause, and a fresh
  project's board gets the reveal chime. Browsers block autoplay, so audio
  may wait for your first click. The 🔊 button in the header mutes everything
  and remembers your choice.
- **Awarding** calls `PUT /rest/api/3/issue/{key}/assignee`, so the token's
  account needs assign permission in the project.
- Fetching caps at 400 tickets per round; a banner tells you to narrow the
  filters beyond that.

## Scripts

- `npm run dev` — start the show
- `npm run test` — unit tests for the JQL builder, ADF flattener, and wheel math
- `npm run typecheck` / `npm run build`
