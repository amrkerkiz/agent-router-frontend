

# New Home Page with Live Routing Demo

## Overview

Restructure the app into two pages:
- **`/`** (new) — Live routing demo with a prompt input hero and real-time routing results
- **`/stats`** — Current dashboard (renamed, unchanged)

## New Files

### 1. `src/pages/Home.tsx`
The new home page with two sections:
- **Hero section**: Title ("Agent Router"), subtitle, and a Vercel AI-style prompt input (built with shadcn textarea + button, styled to match the prompt-input aesthetic — rounded container, placeholder text, submit button, clean minimal look)
- **Results section**: Below the hero, displays routing decisions as they come in. Each result is a card showing: routed agent, confidence score, strategy used, alternatives, and score breakdown. Results stack in reverse-chronological order (newest on top).

### 2. `src/components/home/PromptInput.tsx`
Custom prompt input component styled after Vercel AI Elements:
- Auto-resizing textarea inside a rounded bordered container
- Submit button (arrow icon) on the right
- Optional suggestion chips below ("How do I reset my password?", "I need help with billing", "GDPR data deletion request")
- Loading state with a stop button while routing is in progress

### 3. `src/components/home/RoutingResultCard.tsx`
Displays a single routing decision:
- Task text that was routed
- Primary agent badge with confidence bar
- Strategy used (badge)
- Cache hit indicator
- Expandable section showing alternatives and raw scores (rule/semantic/bandit/combined)
- Animated entry (fade-in slide-up)

### 4. `src/components/home/RoutingResultsList.tsx`
Container that renders a list of `RoutingResultCard` components with empty state messaging.

### 5. `src/hooks/useRouteTask.ts`
A TanStack Query mutation hook that simulates sending a task to `POST /route`:
- Takes task text, returns a mock `RouteResponse` (picks randomly from existing mock data or generates a plausible one based on keywords)
- Simulated 500-1000ms delay for realism
- Returns the response which gets appended to local state

## Modified Files

### `src/App.tsx`
- Add route: `"/"` → `Home`, `"/stats"` → `Dashboard`

### `src/components/home/HomeHeader.tsx`
- Minimal top nav with "Agent Router" title and a link to `/stats` ("View Stats")

## Data Flow

1. User types a task in the prompt input
2. `useRouteTask` mutation fires, simulates delay, returns mock `RouteResponse`
3. Result appends to a local `useState` array in `Home.tsx`
4. `RoutingResultsList` re-renders with the new card animated in
5. User can keep submitting to build up a feed of routing decisions

## Visual Design

- Clean, centered layout (max-w-3xl) for the prompt area
- Results section spans wider (max-w-5xl) with cards in a single column
- Prompt input: white bg, subtle border, rounded-xl, shadow-sm — matching the Vercel AI Elements style
- Suggestion chips as small outline buttons below the input
- Nav link to "/stats" page for the technical breakdown

