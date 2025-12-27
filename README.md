

# XYFlow Nested Node Canvas (Remalt - Fixes)

A React based canvas board built using XYFlow React that supports draggable and nestable nodes with strict resize constraints.

This project focuses on maintaining logical layout rules where a parent node can never be resized smaller than its child node.

---

## Project Overview

This application provides a visual canvas where users can drag nodes from a header panel into the canvas. There are two node types:

* Parent Node
* Child Node

The Child Node can be dragged inside the Parent Node to form a nested structure. Once nested, the Parent Node automatically enforces resize limits based on the Child Node size.

---

## Key Features

* Drag nodes from header to canvas
* Parent and Child node types
* Child Node can be nested inside Parent Node
* Real time parent child relationship tracking
* Parent Node cannot be resized smaller than Child Node
* Resize constraints update dynamically
* Smooth drag and resize interactions
* Clean and scalable architecture

---

## Tech Stack

* React latest version
* Vite
* TypeScript
* Tailwind CSS
* Zustand for state management
* shadcn ui for UI components
* XYFlow React for canvas and interactions

---

## Core Functionality

### Node Nesting

* Users drag a Child Node into a Parent Node
* When dropped inside, the Child Node becomes associated with the Parent Node
* Parent Node tracks the Child Node position and dimensions

### Resize Constraint Logic

This is the most important feature of the project.

* Parent Node cannot be resized smaller than the Child Node
* Minimum width and height of the Parent Node always depend on the Child Node size
* Constraints are enforced during resize, not after resize completes
* If the Child Node size changes, Parent Node constraints update automatically

This ensures the layout always makes logical sense.

---

## State Management

Zustand is used to manage:

* Node positions
* Node dimensions
* Parent child relationships
* Resize constraints

State logic is kept separate from UI components for better maintainability.

---

## UI and UX

* Header toolbar built with shadcn components
* Drag and drop support from header to canvas
* Clear visual boundary for nested nodes
* Resize handles feel responsive and natural
* Resize stops immediately when minimum size is reached

---

## Project Status

Completed and fully functional.

All requirements including nesting behavior and real time resize constraints are implemented.

---

## Getting Started

```bash
git clone https://github.com/Pritam-Git01/remalt-fixes
cd remalt-fixes
npm install
npm run dev
```

---

Made with ❤️ by Pritam and XY flow.
