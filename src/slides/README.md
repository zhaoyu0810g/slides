# SimpleSlides

## Layout
- Always fullscreen
- Left sidebar: slide thumbnails with auto-scroll to active
- Right area: active slide + speaker notes below

## Slide Rendering
- HTML slides rendered in iframe via `srcdoc`, auto-scaled from 1280x720
- Thumbnails use screenshot images; fallback to scaled iframe

## Header
- Icon, title, subtitle
- **Share** button
- **Download** popover (hover): PPTX, PDF, Google Slides, Google Drive, OneDrive
- **Present** popover (hover): Presenter view, Start from beginning, Start from current
- **More** popover (click): Undo/Redo, Add to favorite, Code, History, Edit in Google Slides
- **Close** button

## Slide Interaction (in iframe)
- Hover: dashed blue outline
- Click: select with solid outline, 8 resize handles, inline text editing
- Resize: drag handles to resize elements
- Toolbar: duplicate and delete buttons above selected element

## Undo/Redo
- Snapshot-based history with keyboard shortcuts (Cmd+Z / Cmd+Shift+Z)
- Also accessible from More menu

## Keyboard
- Escape: close slides
- Arrow Up/Left: previous slide
- Arrow Down/Right: next slide

## Presentation Mode
- Browser fullscreen via Fullscreen API
- Black background, slide only, no UI chrome

## Demo
- Route: `/library/office/slides`
