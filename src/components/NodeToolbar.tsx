import { FolderOpen, Sparkles } from "lucide-react";

// Node types that can be dragged from the toolbar
const nodeBlocks = [
    {
        type: "parent",
        label: "Group",
        icon: FolderOpen,
        color: "emerald",
    },
    {
        type: "child",
        label: "AI Image",
        icon: Sparkles,
        color: "orange",
    },
];

export default function NodeToolbar() {
    const onDragStart = (event: React.DragEvent, nodeType: string) => {
        event.dataTransfer.setData("application/reactflow", nodeType);
        event.dataTransfer.effectAllowed = "move";
    };

    return (
        <div className="absolute top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
            <div className="flex items-center gap-4 px-6 py-3">
                <h3 className="text-sm font-medium text-gray-600">Drag and drop to add nodes</h3>
                <div className="flex items-center gap-3">
                    {nodeBlocks.map((block) => {
                        const Icon = block.icon;
                        return (
                            <div
                                key={block.type}
                                draggable
                                onDragStart={(e) => onDragStart(e, block.type)}
                                className="flex flex-col items-center justify-center p-2 w-20 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:shadow-md hover:border-gray-300"
                            >
                                <Icon className="size-4 text-gray-700 mb-1.5 shrink-0" />
                                <span className="text-xs text-gray-600 font-medium text-center leading-tight">
                                    {block.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
