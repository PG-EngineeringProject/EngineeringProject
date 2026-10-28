import type {PlanNode} from "./PlanNode.ts";

export interface PlanEdge {
    index: number|null;
    node: PlanNode;
}