import { create } from "zustand";
import type { Node, Edge, OnEdgesChange } from "@xyflow/react";
import { applyEdgeChanges } from "@xyflow/react";

interface FlowState {
    nodes: Node[];
    edges: Edge[];
    setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
    setEdges: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void;
    onEdgesChange: OnEdgesChange;
}

export const useFlowStore = create<FlowState>((set, get) => ({
    nodes: [],
    edges: [],
    setNodes: (nodes) => {
        if (typeof nodes === "function") {
            set({ nodes: nodes(get().nodes) });
        } else {
            set({ nodes });
        }
    },
    setEdges: (edges) => {
        if (typeof edges === "function") {
            set({ edges: edges(get().edges) });
        } else {
            set({ edges });
        }
    },
    onEdgesChange: (changes) => {
        set({
            edges: applyEdgeChanges(changes, get().edges),
        });
    },
}));
