import { memo } from "react";
import { Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react";
import type { ChildNode } from "@/types";
import { Sparkles, ChevronDown, Unlink, X } from "lucide-react";

interface ChildNodeComponentProps extends NodeProps<ChildNode> {
    data: {
        label: string;
        subtitle?: string;
        description?: string;
        aspectRatio?: string;
        [key: string]: unknown;
    };
}

const ChildNodeComponent = memo(({ id, data, selected, parentId }: ChildNodeComponentProps) => {
    const { setNodes, getNodes } = useReactFlow();

    const handleDetach = (e: React.MouseEvent) => {
        e.stopPropagation();

        const nodes = getNodes();
        const currentNode = nodes.find(n => n.id === id);
        const parent = nodes.find(n => n.id === parentId);

        if (currentNode && parent) {
            // Calculate absolute position
            const absoluteX = currentNode.position.x + parent.position.x;
            const absoluteY = currentNode.position.y + parent.position.y;

            setNodes(nodes.map(n => {
                if (n.id === id) {
                    return {
                        ...n,
                        parentId: undefined,
                        position: { x: absoluteX, y: absoluteY },
                        extent: undefined,
                        expandParent: undefined,
                    };
                }
                // Update parent child count
                if (n.id === parentId && n.type === "parent") {
                    const newCount = (Number(n.data.childCount) || 1) - 1;
                    return {
                        ...n,
                        data: { ...n.data, childCount: newCount },
                    };
                }
                return n;
            }));
        }
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        const nodes = getNodes();

        // If node has a parent, update the parent's child count
        const updatedNodes = nodes
            .filter(n => n.id !== id)
            .map(n => {
                if (n.id === parentId && n.type === "parent") {
                    const newCount = (Number(n.data.childCount) || 1) - 1;
                    return {
                        ...n,
                        data: { ...n.data, childCount: newCount },
                    };
                }
                return n;
            });

        setNodes(updatedNodes);
    };

    return (
        <div className={`child-node w-[280px] bg-white rounded-lg shadow-lg border overflow-visible relative ${selected ? 'ring-2 ring-orange-500 ring-offset-2' : 'border-gray-200'}`}>
            {/* Detach Button - Only show when selected AND has a parent */}
            {selected && parentId && (
                <button
                    onClick={handleDetach}
                    className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-white text-[10px] font-medium rounded-lg shadow-lg transition-colors z-50"
                >
                    <Unlink className="w-3 h-3" />
                    Detach
                </button>
            )}

            {/* Delete Button - Show when selected */}
            {selected && (
                <button
                    onClick={handleDelete}
                    className="absolute -top-2 -right-2 flex items-center justify-center w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors z-50"
                >
                    <X className="w-3 h-3" />
                </button>
            )}

            {/* Header */}
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-500 text-white rounded-t-lg">
                <div className="flex items-center justify-center w-5 h-5 bg-orange-400 rounded">
                    <Sparkles className="w-3 h-3" />
                </div>
                <div className="flex flex-col">
                    <span className="font-semibold text-xs leading-tight">{data.label}</span>
                    {data.subtitle && (
                        <span className="text-[8px] opacity-80 leading-tight">{data.subtitle}</span>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-3 space-y-3">
                <div>
                    <label className="text-xs text-gray-600 mb-1 block">
                        Describe the image you want to generate
                    </label>
                    <textarea
                        className="w-full p-2 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded resize-none"
                        rows={3}
                        placeholder="A futuristic cityscape at sunset with flying cars and neon lights..."
                        defaultValue={data.description || ""}
                    />
                </div>

                <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-600">Aspect Ratio:</label>
                    <button className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 border border-gray-200 rounded">
                        <span>{data.aspectRatio || "16:9 (Landscape)"}</span>
                        <ChevronDown className="w-3 h-3" />
                    </button>
                </div>

                <button className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded flex items-center justify-center gap-2 transition-colors">
                    <Sparkles className="w-4 h-4" />
                    Generate Image
                </button>
            </div>

            {/* Connection Handles */}
            <Handle
                type="source"
                position={Position.Right}
                className="w-3 h-3 bg-gray-400 border-2 border-white"
            />
            <Handle
                type="target"
                position={Position.Left}
                className="w-3 h-3 bg-gray-400 border-2 border-white"
            />
        </div>
    );
});

ChildNodeComponent.displayName = "ChildNode";

export default ChildNodeComponent;
