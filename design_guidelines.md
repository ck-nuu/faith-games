# Catholic Faith Interactive Game Platform - Design Guidelines

## Design Approach

**Hybrid Educational-Gamification Model** inspired by Duolingo's engaging learning patterns and Khan Academy's clarity, adapted for reverent Catholic aesthetic. Focus on joyful learning while maintaining dignity appropriate for sacred content.

## Typography

**Font Families:**
- Headings: Playfair Display (serif, adds reverence and tradition)
- Body/UI: Inter (clean, highly readable for all ages)
- Game Cards: Nunito (friendly, approachable for younger users)

**Scale:**
- Hero/Page Titles: text-4xl to text-6xl (font-semibold)
- Section Headers: text-2xl to text-3xl (font-semibold)
- Game Instructions: text-lg (font-medium)
- Card Text: text-base (font-normal)
- Descriptions/Facts: text-sm (font-normal)

## Layout System

**Spacing Units:** Consistently use Tailwind spacing of 4, 6, 8, 12, 16, 20, 24 for rhythm
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Button padding: px-6 py-3

**Container Strategy:**
- Max-width: max-w-6xl for main content
- Game areas: max-w-4xl (centered focus)
- Cards/Grid: w-full with responsive columns

## Page Structure

**Age Selection Landing:**
- Hero section (60vh): Welcoming image of diverse Catholic youth in church/learning setting
- Three prominent age-group cards in single row (desktop) / stacked (mobile)
- Each card shows age range, learning focus icon, and "Start Learning" CTA
- Brief platform introduction below hero
- Footer with Catholic organization branding/links

**Game Selection Dashboard:**
- Header with selected age group badge and back navigation
- Two-column grid (desktop) / stacked (mobile) for game cards
- Each game card: illustration, title, description, difficulty indicator, "Play" button
- Progress indicators (future: shows completion/stars)
- Encouraging message section with saint quote or scripture

**Game Play Screens:**
- Persistent header: game title, difficulty level, progress indicator
- Central game area: max-w-4xl with generous whitespace
- Clear instruction panel at top
- Interactive game zone (drag-drop or card grid)
- Bottom action bar: "Check Answer" / "Submit" / "Next Round"
- Feedback modal: overlay with results, explanations, and catechetical insights

## Component Library

**Age Group Selection Cards:**
- Large cards (min-h-64) with icon, age range, description
- Hover: subtle lift (shadow-lg) and scale (scale-105)
- Each card uses age-appropriate illustration

**Game Cards:**
- Landscape orientation with game preview illustration
- Title, subtitle, difficulty badge
- Rounded corners (rounded-xl), shadow-md
- CTA button at bottom

**Draggable Mass Sequence Cards:**
- Horizontal cards with sequence number slot
- Clear typography hierarchy: main text bold, subtext lighter
- Drag handles (icon: grip-vertical)
- Drop zones with dashed borders when active

**Matching Game Cards:**
- Square cards (aspect-square) in grid
- Flip animation on click
- Front: decorative pattern, Back: image or text
- Matched pairs remain visible with success indicator

**Feedback Components:**
- Success: gentle green background with checkmark icon
- Incorrect: soft red background with informative message
- Educational callout boxes: light gold/cream background with teaching points
- Modal overlays: centered, max-w-lg, with close button

**Buttons:**
- Primary: rounded-lg, px-6 py-3, font-semibold
- Secondary: outlined variant
- Buttons on images: backdrop-blur-sm with semi-transparent background

**Progress Indicators:**
- Step progress bar for multi-stage games
- Circular progress for completion percentage
- Star ratings for performance feedback

## Age-Specific Styling

**Children (7-12):**
- Brighter accent tones, rounded-2xl corners everywhere
- Larger touch targets (min 48px)
- Playful illustrations, cartoon-style liturgical objects
- Bigger fonts, more generous spacing

**Teens (13-16):**
- Modern card-based layouts
- Real photography mixed with clean icons
- Balanced whitespace
- Standard component sizing

**Young Adults (16-25):**
- Sophisticated, minimal aesthetic
- High-quality liturgical photography
- Dense information presentation
- Compact spacing where appropriate

## Iconography

Use **Heroicons** (outline style) for UI elements:
- Navigation: arrow-left, home
- Game actions: check, x-mark, arrow-path (retry)
- Features: academic-cap, book-open, star
- Liturgical custom icons: Use placeholder comments for chalice, thurible, etc.

## Images

**Hero Image (Age Selection):**
Large hero image showing diverse Catholic youth engaged in learning/worship - warm, inviting, joyful atmosphere. Should convey both faith and education.

**Game Illustration Previews:**
Each game card features a preview illustration representing the activity (Mass sequence diagram for Order of Mass, liturgical objects montage for matching game)

**Liturgical Object Photography:**
- Children: Colorful, simplified illustrations of chalice, ciborium, chasuble, etc.
- Teens/Adults: Professional photographs of actual liturgical items on neutral backgrounds

**Background Treatments:**
Subtle texture or gradient overlays (never distracting from content) - consider subtle cross or church architecture watermarks at very low opacity for reverent aesthetic

## Animations

**Minimal, Purposeful Motion:**
- Card hover: subtle lift and shadow
- Drag and drop: smooth transitions, snap-to-grid
- Card flip: 3D flip animation (duration-300)
- Success feedback: gentle scale pulse
- Avoid: excessive parallax, distracting movements

## Responsive Behavior

- Mobile-first approach
- Age selection: 1 column → 3 columns (lg:)
- Game cards: stack → 2 columns (md:)
- Draggable items: full-width → multi-column (md:)
- Matching grid: 2x3 → 4x3 → 6x3 based on viewport

This platform balances educational clarity with engaging gamification while maintaining the reverence appropriate for Catholic content.