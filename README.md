# Pipeline Builder

A visual workflow builder using React Flow with a FastAPI backend for pipeline validation.

## Features

### Part 1: Node Abstraction
- **BaseNode**: A reusable TypeScript abstraction for creating workflow nodes
  - Props: `title`, `description`, `inputs`, `outputs`, `content`, `icon`, `styles`
  - Shared logic: render handles, label positions, header, footer, accessibility attributes
- **9 Node Types**:
  1. **Input Node** - Pass data into the workflow
  2. **Output Node** - Output data from the workflow  
  3. **LLM Node** - Large Language Model processing
  4. **Text Node** - Text manipulation with variable support
  5. **Filter Node** - Filter data based on conditions
  6. **Transform Node** - Transform text (uppercase, lowercase, etc.)
  7. **API Node** - Make HTTP requests
  8. **Conditional Node** - Branch workflow based on conditions
  9. **Merge Node** - Combine multiple inputs

### Part 2: Styling
- shadcn UI components for consistent design
- Light/dark theme support with CSS variables
- Clean, modern design inspired by VectorShift

### Part 3: Text Node Logic
- **Auto-resize**: Width and height adjust as user types
- **Variable Detection**: Recognizes `{{variableName}}` syntax
  - Creates dynamic input handles for each variable
  - Valid JavaScript variable names only

### Part 4: Backend Integration
- FastAPI backend with DAG detection
- Kahn's algorithm for cycle detection
- Returns: `num_nodes`, `num_edges`, `is_dag`

## Getting Started

### Frontend

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend

```bash
cd backend

# Create virtual environment (optional)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start server
python main.py
# Or use uvicorn directly:
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

## API Endpoints

### POST /pipelines/parse

Parse a pipeline and check if it's a valid DAG.

**Request Body:**
```json
{
  "nodes": [
    {
      "id": "string",
      "type": "string",
      "position": { "x": 0, "y": 0 },
      "data": { "id": "string", "nodeType": "string" }
    }
  ],
  "edges": [
    {
      "id": "string",
      "source": "string",
      "target": "string",
      "sourceHandle": "string (optional)",
      "targetHandle": "string (optional)"
    }
  ]
}
```

**Response:**
```json
{
  "num_nodes": 5,
  "num_edges": 4,
  "is_dag": true
}
```

## Project Structure

```
project/
├── src/
│   ├── api/
│   │   └── pipeline.ts      # API client functions
│   ├── components/
│   │   ├── ui/              # shadcn UI components
│   │   ├── DraggableNode.tsx
│   │   ├── PipelineUI.tsx
│   │   ├── SubmitButton.tsx
│   │   ├── ThemeToggle.tsx
│   │   └── Toolbar.tsx
│   ├── lib/
│   │   └── utils.ts         # Utility functions (cn)
│   ├── nodes/
│   │   ├── abstract/
│   │   │   └── BaseNode.tsx # Node abstraction
│   │   ├── InputNode.tsx
│   │   ├── OutputNode.tsx
│   │   ├── LLMNode.tsx
│   │   ├── TextNode.tsx
│   │   ├── FilterNode.tsx
│   │   ├── TransformNode.tsx
│   │   ├── APINode.tsx
│   │   ├── ConditionalNode.tsx
│   │   ├── MergeNode.tsx
│   │   └── index.ts
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   ├── App.tsx
│   ├── globals.css
│   ├── main.tsx
│   └── store.ts             # Zustand store
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Technology Stack

### Frontend
- React 19
- TypeScript
- @xyflow/react v12 (React Flow)
- Tailwind CSS v4
- shadcn UI
- Zustand (state management)
- Lucide React (icons)

### Backend
- FastAPI
- Pydantic v2
- uvicorn

## License

MIT
