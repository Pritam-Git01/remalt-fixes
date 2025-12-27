import type { Node, BuiltInNode } from "@xyflow/react";

// Parent Node Data - using index signature for Record<string, unknown> compatibility
export type ParentNodeData = {
    label: string;
    description?: string;
    [key: string]: unknown;
};

export type ParentNode = Node<ParentNodeData, "parent">;

// Child Node Data - using index signature for Record<string, unknown> compatibility
export type ChildNodeData = {
    label: string;
    subtitle?: string;
    description?: string;
    aspectRatio?: string;
    [key: string]: unknown;
};

export type ChildNode = Node<ChildNodeData, "child">;

// Union of all custom nodes
export type AppNode = BuiltInNode | ParentNode | ChildNode;
