# Design Guidelines: Lightweight Forum Web App

## Design Approach

**Selected Framework**: Modern Discussion Platform (inspired by Discourse, Linear's clarity + Reddit's content density)

This forum prioritizes readability, content hierarchy, and seamless conversation flow while maintaining visual appeal through thoughtful typography and spatial design.

---

## Typography System

**Primary Font**: Inter (Google Fonts)
**Secondary Font**: JetBrains Mono (for timestamps, metadata)

**Hierarchy**:
- Page Titles: text-4xl font-bold (landing hero)
- Thread Titles: text-2xl font-semibold
- Section Headers: text-xl font-semibold
- Body Text: text-base leading-relaxed
- Metadata/Timestamps: text-sm text-gray-500
- Button Text: text-sm font-medium

---

## Layout System

**Spacing Units**: Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Card padding: p-6
- Section spacing: py-12 or py-16
- Component gaps: gap-4 or gap-6
- Content max-width: max-w-4xl (reading comfort)

**Grid Pattern**: Single column for content (optimal readability), two-column for landing page features

---

## Component Library

### Landing Page Structure
**Hero Section** (h-screen or min-h-screen):
- Large hero image: Community discussion scene (people collaborating, modern workspace, or abstract conversation visual)
- Centered content overlay with blurred-background container
- Main headline + subheadline
- Email input with inline "Get Started" button
- Trust indicator: "Join 2,500+ active discussions"

**Feature Section** (py-20):
- Two-column grid (lg:grid-cols-2)
- Left: "Start Meaningful Conversations" with bullet points
- Right: "Stay Connected" with community stats
- Icons from Heroicons (ChatBubbleLeftRightIcon, UserGroupIcon, SparklesIcon)

**Footer**: 
- Simple navigation links
- "Built with React • Open Source" tagline

### Thread List View
**Header Bar**:
- App logo/name (text-2xl font-bold)
- "New Thread" button (primary, top-right)
- User email display (text-sm, subtle)

**Thread Cards** (space-y-4):
- Border-left accent (4px colored stripe for visual interest)
- Thread title (text-xl font-semibold, hover:underline)
- Preview text (text-gray-600, line-clamp-2)
- Metadata row: Author email, timestamp, comment count with icon
- Full-width cards with p-6, rounded-lg, subtle hover shadow

**Empty State**: 
- Centered icon + "No threads yet" message
- "Start the first discussion" CTA

### Thread Detail View
**Thread Header**:
- Full thread title (text-3xl font-bold)
- Author info bar: Email, timestamp, "Original Post" badge
- Original post content (leading-relaxed, max-w-prose)

**Comments Section**:
- Nested comment tree with left border indentation (border-l-2, pl-6)
- Each comment: Author email, timestamp, content
- Reply button (text-sm, subtle)
- Comment input at bottom: Textarea + "Post Comment" button

**New Thread Form**:
- Clean vertical layout
- Thread title input (large, text-2xl placeholder)
- Content textarea (min-h-48)
- Preview/formatting hints (text-sm text-gray-500)
- Action buttons: "Create Thread" (primary), "Cancel" (secondary)

### UI Elements
**Buttons**:
- Primary: Solid background, medium padding (px-6 py-3), rounded-lg
- Secondary: Border-only, same padding
- Text buttons: No background, py-2

**Input Fields**:
- All inputs: Full border (border-gray-300), rounded-lg, px-4 py-3
- Focus states: Ring with primary color
- Labels: text-sm font-medium mb-2

**Cards/Containers**:
- Background: white with border or subtle shadow
- Border radius: rounded-lg
- Consistent padding: p-6

---

## Navigation Pattern
- Header persists across all views (sticky top-0)
- Breadcrumb trail on thread detail: "All Threads > Thread Title"
- Back navigation always visible and accessible

---

## Content Density
- Generous line-height for readability (leading-relaxed)
- Adequate spacing between threads/comments (space-y-6)
- Max content width for optimal reading (max-w-4xl)
- Comfortable padding around all interactive elements

---

## Animations
Minimal, performance-focused:
- Subtle hover effects on cards (shadow transition)
- Smooth page transitions with React Router
- No scroll animations or complex effects

---

## Images
**Hero Image**: 
- Full-width, full-height landing hero
- Subject: Modern community/collaboration scene or abstract discussion visual (diverse people in conversation, colorful speech bubbles, or geometric communication pattern)
- Treatment: Slight overlay gradient for text readability
- Placement: Background of hero section with blurred-background content card overlay

No other images required - focus on typography and content clarity.