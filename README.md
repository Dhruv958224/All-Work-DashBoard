# StudioFlow | All work, prioritized

A React + JavaScript + Tailwind CSS v4 redesign of the starter [All work assignment].

## The three 10 a.m. questions

1. **What is already late or blocked?** Red/orange KPI cards, clear due indicators and a first-position “Needs immediate attention” group answer this at a glance.
2. **What needs action today, and what should I do first?** A “Due today” KPI, an “Up next” group and default urgency sort make the next action apparent.
3. **Who owns each job, for which client, and how much work is done?** The queue shows clients, brands, owner initials, statuses, due dates and priorities; the completed summary and owner/client filters answer accountability questions fast. Clicking any row shows full detail.

## What I changed, and why

- **Removed from initial view:** repeated low-priority detail and full-length lists. Unlike the original equal-weight rows, the landing view shows 15 items at a time. More items remain accessible via “Load 25 more.”
- **Grouped:** blocked + overdue under immediate attention; due today + urgent under “Up next”; routine tasks under “On track.” This prioritizes exceptional work without discarding any information.
- **Moved:** counts (overdue, blocked, due today, completed) directly under heading; status and due date into easily scanned row fields; full attributes into an accessible read-only details drawer.
- **Kept:** id, title, client, brand, type, status, priority, owner(s) and due date; all accessible via list and drawer.

## Stack

React 19, JavaScript, Vite, Tailwind CSS v4 and custom theme-aware CSS. No backend or icons package.

## Initial setup
1. Run:

```bash
npm install
npm run dev
```