import { memo } from "react";
import { Handle, Position, NodeResizer, type NodeProps } from "@xyflow/react";
import type { ParentNode } from "@/types";
import { Pencil, FolderOpen } from "lucide-react";

interface ParentNodeComponentProps extends NodeProps<ParentNode> {
    data: {
        label: string;
        description?: string;
        isDragOver?: boolean;
        childCount?: number;
        [key: string]: unknown;
    };
}

const ParentNodeComponent = memo(({ data, selected }: ParentNodeComponentProps) => {
    const isDragOver = data.isDragOver ?? false;
    const childCount = data.childCount ?? 0;

    return (
        <>
            <NodeResizer
                minWidth={200}
                minHeight={150}
                isVisible={selected}
                lineClassName="border-emerald-500"
                handleClassName="h-3 w-3 bg-white border-2 border-emerald-500 rounded-full"
            />

            <div
                className={`parent-node w-full h-full flex flex-col bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-200 ${isDragOver
                        ? 'border-2 border-dashed border-emerald-600'
                        : 'border border-gray-200'
                    }`}
            >
                {/* Header */}
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-700 text-white">
                    <FolderOpen className="w-4 h-4" />
                    <span className="font-medium text-sm">{data.label}</span>
                    <Pencil className="w-3 h-3 opacity-70 cursor-pointer hover:opacity-100" />

                    {/* Child Count Badge */}
                    {childCount > 0 && (
                        <span className="ml-auto px-2 py-0.5 text-xs bg-emerald-600 rounded-full">
                            {childCount} {childCount === 1 ? 'node' : 'nodes'}
                        </span>
                    )}
                </div>

                {/* Content Area - pointer-events-none so children are clickable */}
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                    {isDragOver ? (
                        <div className="text-emerald-600 text-sm font-medium">
                            Drop here to add to group
                        </div>
                    ) : childCount === 0 ? (
                        <>
                            <div className="text-gray-400 text-sm font-medium mb-1">Empty group</div>
                            <div className="text-gray-300 text-xs">Drag nodes here to organize them</div>
                        </>
                    ) : null}
                </div>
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
        </>
    );
});

ParentNodeComponent.displayName = "ParentNode";

export default ParentNodeComponent;
