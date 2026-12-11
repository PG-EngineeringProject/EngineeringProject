import type {PlanEdge} from "./PlanEdge.ts";
import type {PageInfo} from "./PageInfo.ts";

export interface PlanConnection {
    edges: PlanEdge[];
    pageInfo: PageInfo;
}