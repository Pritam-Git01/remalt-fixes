import { useCallback, useRef, useEffect } from "react";
import {
    ReactFlow,
    ReactFlowProvider,
    Background,
    Controls,
    type Node,
    type NodeTypes,
    type OnNodesChange,
    applyNodeChanges,
    type NodeChange,
    type NodeDimensionChange,
    useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import ParentNode from "@/components/nodes/ParentNode";
import ChildNode from "@/components/nodes/ChildNode";
import NodeToolbar from "@/components/NodeToolbar";
import { useFlowStore } from "@/store/flowStore";

// Define custom node types
const nodeTypes: NodeTypes = {
    parent: ParentNode,
    child: ChildNode,
};

// Initial nodes - start with empty canvas
const getInitialNodes = (): Node[] => [];

// Node ID counter for unique IDs
let nodeIdCounter = 0;
const getNextNodeId = (type: string) => `${type}-${++nodeIdCounter}`;

// Calculate minimum parent size based on child nodes
const calculateMinParentSize = (parentNode: Node, allNodes: Node[]) => {
    const padding = 20;
    const headerHeight = 36;

    let minWidth = 200;
    let minHeight = 150;

    allNodes.forEach((node) => {
        if (node.parentId === parentNode.id) {
            const nodeWidth = node.measured?.width || (node.width as number) || 280;
            const nodeHeight = node.measured?.height || (node.height as number) || 200;

            const childRight = node.position.x + nodeWidth + padding;
            const childBottom = node.position.y + nodeHeight + padding + headerHeight;

            minWidth = Math.max(minWidth, childRight);
            minHeight = Math.max(minHeight, childBottom);
        }
    });

    return { minWidth, minHeight };
};

// Check if child is inside parent bounds
const isInsideParent = (childNode: Node, parentNode: Node) => {
    const parentWidth = parentNode.measured?.width || (parentNode.width as number) || 400;
    const parentHeight = parentNode.measured?.height || (parentNode.height as number) || 300;
    const childWidth = childNode.measured?.width || (childNode.width as number) || 280;
    const childHeight = childNode.measured?.height || (childNode.height as number) || 200;

    const childCenterX = childNode.position.x + childWidth / 2;
    const childCenterY = childNode.position.y + childHeight / 2;

    const parentLeft = parentNode.position.x;
    const parentRight = parentNode.position.x + parentWidth;
    const parentTop = parentNode.position.y;
    const parentBottom = parentNode.position.y + parentHeight;

    return (
        childCenterX > parentLeft &&
        childCenterX < parentRight &&
        childCenterY > parentTop &&
        childCenterY < parentBottom
    );
};

// Update childCount for all parent nodes
const updateParentChildCount = (nodes: Node[]): Node[] => {
    const childCountByParent = new Map<string, number>();

    // Count children for each parent
    nodes.forEach((node) => {
        if (node.parentId) {
            const count = childCountByParent.get(node.parentId) ?? 0;
            childCountByParent.set(node.parentId, count + 1);
        }
    });

    // Update parent nodes with childCount
    return nodes.map((node) => {
        if (node.type === "parent") {
            const childCount = childCountByParent.get(node.id) ?? 0;
            if (node.data.childCount !== childCount) {
                return {
                    ...node,
                    data: { ...node.data, childCount },
                };
            }
        }
        return node;
    });
};

function Flow() {
    const { nodes, setNodes, edges, onEdgesChange } = useFlowStore();
    const previousNodesRef = useRef<Node[]>([]);
    const initialized = useRef(false);
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const { screenToFlowPosition } = useReactFlow();
    // Initialize nodes on first render
    useEffect(() => {
        if (!initialized.current) {
            const initial = getInitialNodes();
            setNodes(updateParentChildCount(initial));
            previousNodesRef.current = initial;
            initialized.current = true;
        }
    }, [setNodes]);

    const onNodesChange: OnNodesChange = useCallback(
        (changes: NodeChange[]) => {
            let newNodes = applyNodeChanges(changes, nodes);

            // Check for resize changes on parent nodes
            changes.forEach((change) => {
                if (change.type === "dimensions" && change.resizing) {
                    const dimensionChange = change as NodeDimensionChange;
                    const parentNode = newNodes.find((n) => n.id === dimensionChange.id);

                    if (parentNode?.type === "parent" && dimensionChange.dimensions) {
                        const { minWidth, minHeight } = calculateMinParentSize(parentNode, newNodes);

                        // Enforce minimum size
                        if (
                            dimensionChange.dimensions.width < minWidth ||
                            dimensionChange.dimensions.height < minHeight
                        ) {
                            newNodes = newNodes.map((n: Node) => {
                                if (n.id === parentNode.id) {
                                    return {
                                        ...n,
                                        style: {
                                            ...n.style,
                                            width: Math.max(dimensionChange.dimensions!.width, minWidth),
                                            height: Math.max(dimensionChange.dimensions!.height, minHeight),
                                        },
                                        measured: {
                                            width: Math.max(dimensionChange.dimensions!.width, minWidth),
                                            height: Math.max(dimensionChange.dimensions!.height, minHeight),
                                        },
                                    };
                                }
                                return n;
                            });
                        }
                    }
                }
            });

            // Update parent childCount
            newNodes = updateParentChildCount(newNodes);
            previousNodesRef.current = newNodes;
            setNodes(newNodes);
        },
        [nodes, setNodes]
    );

    // Handle drag start - ungroup child from parent when dragging begins
    const onNodeDragStart = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            // Only handle child nodes that are currently grouped
            if (node.type !== "child" || !node.parentId) return;

            const parentNode = nodes.find((n: Node) => n.id === node.parentId);
            if (!parentNode) return;

            // Convert relative position to absolute position
            const absoluteX = node.position.x + parentNode.position.x;
            const absoluteY = node.position.y + parentNode.position.y;

            // Ungroup the child node
            const updatedNodes = nodes.map((n: Node) => {
                if (n.id === node.id) {
                    return {
                        ...n,
                        parentId: undefined,
                        position: { x: absoluteX, y: absoluteY },
                        extent: undefined,
                        expandParent: undefined,
                    };
                }
                // Update parent child count
                if (n.id === node.parentId && n.type === "parent") {
                    const newCount = (Number(n.data.childCount) || 1) - 1;
                    return {
                        ...n,
                        data: { ...n.data, childCount: newCount },
                    };
                }
                return n;
            });

            setNodes(updatedNodes);
        },
        [nodes, setNodes]
    );

    // Handle drag event to show drop indicator for ALL child nodes
    const onNodeDrag = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            // Show drop indicator for all child nodes being dragged
            if (node.type !== "child") return;

            const parentNodes = nodes.filter((n: Node) => n.type === "parent");

            let hoveredParentId: string | undefined = undefined;

            for (const parent of parentNodes) {
                if (isInsideParent(node, parent)) {
                    hoveredParentId = parent.id;
                    break;
                }
            }

            // Update drag over state for all parent nodes
            const updatedNodes = nodes.map((n: Node) => {
                if (n.type === "parent") {
                    const shouldShowDragOver = n.id === hoveredParentId;
                    if (n.data.isDragOver !== shouldShowDragOver) {
                        return {
                            ...n,
                            data: { ...n.data, isDragOver: shouldShowDragOver },
                        };
                    }
                }
                return n;
            });

            // Only update if something changed
            if (updatedNodes.some((n, i) => n !== nodes[i])) {
                setNodes(updatedNodes);
            }
        },
        [nodes, setNodes]
    );

    const onNodeDragStop = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            // Clear all drag over states first
            let updatedNodes = nodes.map((n: Node) => {
                if (n.type === "parent" && n.data.isDragOver) {
                    return {
                        ...n,
                        data: { ...n.data, isDragOver: false },
                    };
                }
                return n;
            });

            // Handle reparenting when child is dropped
            if (node.type !== "child") {
                updatedNodes = updateParentChildCount(updatedNodes);
                setNodes(updatedNodes);
                return;
            }

            // Check if child should be grouped to a parent (works for all children now)

            // Child doesn't have parent, check if it should get one
            const parentNodes = updatedNodes.filter((n: Node) => n.type === "parent");

            let newParentId: string | undefined = undefined;

            for (const parent of parentNodes) {
                if (isInsideParent(node, parent)) {
                    newParentId = parent.id;
                    break;
                }
            }

            if (newParentId) {
                // Reparent the node
                const parent = updatedNodes.find((n: Node) => n.id === newParentId);
                if (parent) {
                    updatedNodes = updatedNodes.map((n: Node) => {
                        if (n.id === node.id) {
                            return {
                                ...n,
                                parentId: newParentId,
                                position: {
                                    x: node.position.x - parent.position.x,
                                    y: node.position.y - parent.position.y,
                                },
                                extent: undefined,
                                expandParent: true,
                                zIndex: 1000, // Keep child above parent
                            };
                        }
                        return n;
                    });
                }
            }

            updatedNodes = updateParentChildCount(updatedNodes);
            setNodes(updatedNodes);
        },
        [nodes, setNodes]
    );

    // Handle drag over from toolbar
    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    }, []);

    // Handle drop from toolbar
    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData("application/reactflow");
            if (!type) return;

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            let newNode: Node;

            if (type === "parent") {
                newNode = {
                    id: getNextNodeId("parent"),
                    type: "parent",
                    position,
                    data: { label: "Group", isDragOver: false, childCount: 0 },
                    style: { width: 400, height: 300 },
                    zIndex: 0,
                };
            } else {
                // Check if dropping inside a parent node
                const parentNodes = nodes.filter((n: Node) => n.type === "parent");
                let targetParent: Node | undefined;

                for (const parent of parentNodes) {
                    const parentWidth = parent.measured?.width || (parent.width as number) || 400;
                    const parentHeight = parent.measured?.height || (parent.height as number) || 300;

                    const parentLeft = parent.position.x;
                    const parentRight = parent.position.x + parentWidth;
                    const parentTop = parent.position.y;
                    const parentBottom = parent.position.y + parentHeight;

                    if (
                        position.x > parentLeft &&
                        position.x < parentRight &&
                        position.y > parentTop &&
                        position.y < parentBottom
                    ) {
                        targetParent = parent;
                        break;
                    }
                }

                if (targetParent) {
                    // Create child nested inside parent
                    newNode = {
                        id: getNextNodeId("child"),
                        type: "child",
                        position: {
                            x: position.x - targetParent.position.x,
                            y: position.y - targetParent.position.y,
                        },
                        parentId: targetParent.id,
                        expandParent: true,
                        data: {
                            label: "AI Image Generator",
                            subtitle: "Powered by Gemini 2.0 Flash Image",
                            description: "",
                            aspectRatio: "16:9 (Landscape)",
                        },
                        zIndex: 1000,
                    };
                } else {
                    // Create standalone child
                    newNode = {
                        id: getNextNodeId("child"),
                        type: "child",
                        position,
                        data: {
                            label: "AI Image Generator",
                            subtitle: "Powered by Gemini 2.0 Flash Image",
                            description: "",
                            aspectRatio: "16:9 (Landscape)",
                        },
                        zIndex: 1000,
                    };
                }
            }

            const updatedNodes = updateParentChildCount([...nodes, newNode]);
            setNodes(updatedNodes);
        },
        [nodes, setNodes, screenToFlowPosition]
    );

    return (
        <div className="w-screen h-screen bg-gray-100 relative" ref={reactFlowWrapper}>
            <NodeToolbar />
            <div className="w-full h-full pt-[68px]">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onNodeDragStart={onNodeDragStart}
                    onNodeDrag={onNodeDrag}
                    onNodeDragStop={onNodeDragStop}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                    nodeTypes={nodeTypes}
                    fitView
                    className="bg-dotted"
                >
                    <Background gap={12} size={1} />
                    <Controls className="rounded-md border border-gray-200 shadow-lg overflow-hidden" />
                </ReactFlow>
            </div>
        </div>
    );
}

// Wrap in ReactFlowProvider for useReactFlow hook
export default function App() {
    return (
        <ReactFlowProvider>
            <Flow />
        </ReactFlowProvider>
    );
}
