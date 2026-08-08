# Graph Engineering: Lighthouse

**Version:** 0.1.0
**Generated:** 2026-08-08
**Nodes:** 28 | **Phases:** 8 | **Loop specs:** 4

Real-time graph engineering visualization dashboard. Parses `docs/graph-engineering.md` from any project, renders interactive DAG canvas with live node status, loop tracking, and agent assignments.

---

## Section 1: Task Graph Topology

### Nodes

```
FOUNDATION:     scaffold, port-claim
BACKEND:        db-setup, event-api, graph-parser, ws-server, journal-watcher, correlator
FRONTEND:       app-shell, graph-canvas, node-card, edge-rendering, layout-engine
REALTIME:       ws-client, store-graph, store-events, store-ui, status-engine
SIDEBAR:        sidebar, phase-progress, event-feed
PANELS:         node-detail-panel, loop-panel, session-panel, shared-state-panel
PATTERN:        hook-script, pattern-install, pattern-manifest, launch-script
INTEGRATION:    e2e-test, aoa-integration
```

### Edges

```
scaffold → port-claim
port-claim → db-setup
port-claim → app-shell

db-setup → event-api → ws-server → journal-watcher
db-setup → graph-parser
journal-watcher + graph-parser → correlator

app-shell → graph-canvas → node-card
graph-canvas → edge-rendering
node-card + edge-rendering → layout-engine

app-shell → ws-client → store-graph → store-events → store-ui → status-engine

layout-engine → sidebar → phase-progress
sidebar → event-feed

status-engine → node-detail-panel → loop-panel → session-panel → shared-state-panel

event-api → hook-script → pattern-install → pattern-manifest → launch-script
hook-script + pattern-install → aoa-integration

node-detail-panel + loop-panel → e2e-test
```

---

## Section 2: Node Specifications

#### Node: scaffold
- **Type**: scaffold
- **Agent**: (main context)
- **Depends on**: (none)
- **Inputs**: `~/Development/patterns/blueprint/checklist.md`
- **Outputs**: Vite project at `~/Development/lighthouse/`
- **Loop pattern**: one-shot
- **Success criteria**: `npm run dev` starts on port 5205
- **Estimated effort**: Trivial

#### Node: port-claim
- **Type**: config
- **Agent**: (main context)
- **Depends on**: scaffold
- **Inputs**: `~/Development/patterns/port-registry.md`
- **Outputs**: Updated port-registry.md (5205, 3032)
- **Loop pattern**: one-shot
- **Success criteria**: Ports registered, no conflicts
- **Estimated effort**: Trivial

#### Node: db-setup
- **Type**: config
- **Agent**: backend-architect
- **Depends on**: port-claim
- **Inputs**: HM dashboard db.ts pattern
- **Outputs**: `server/db.ts`, `server/migrations.ts`
- **Loop pattern**: one-shot
- **Success criteria**: SQLite connects, WAL mode, all 9 tables created
- **Estimated effort**: Small

#### Node: event-api
- **Type**: feature
- **Agent**: backend-architect
- **Depends on**: db-setup
- **Inputs**: Hook payload format
- **Outputs**: `server/routes/events.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: POST /api/events persists to SQLite, returns 200
- **Estimated effort**: Small

#### Node: graph-parser
- **Type**: feature
- **Agent**: backend-architect
- **Depends on**: db-setup
- **Inputs**: AOA `docs/graph-engineering.md` format
- **Outputs**: `server/parser/graph-engineering.ts`, `server/parser/types.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Correctly extracts all nodes, edges, loop specs, shared state, build phases from AOA graph
- **Estimated effort**: Medium

#### Node: ws-server
- **Type**: feature
- **Agent**: backend-architect
- **Depends on**: event-api
- **Inputs**: HM dashboard WebSocket pattern
- **Outputs**: `server/ws.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: WebSocket on ws://localhost:3032/ws, broadcast works, heartbeat functional
- **Estimated effort**: Small

#### Node: journal-watcher
- **Type**: feature
- **Agent**: backend-architect
- **Depends on**: ws-server
- **Inputs**: Session journal format
- **Outputs**: `server/watcher.ts`
- **Loop pattern**: one-shot
- **Success criteria**: File changes in journals/ and graph-engineering.md trigger events within 500ms
- **Estimated effort**: Small

#### Node: correlator
- **Type**: feature
- **Agent**: backend-architect
- **Depends on**: journal-watcher, graph-parser
- **Inputs**: Event stream, parsed graph, file path heuristics
- **Outputs**: `server/correlator.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Tool events on known output paths correctly correlated to nodes (>80% accuracy)
- **Estimated effort**: Medium

#### Node: app-shell
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: port-claim
- **Inputs**: Project layout conventions
- **Outputs**: `src/App.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/layout/StatusBar.tsx`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Dashboard shell renders with header, collapsible sidebar, main canvas area
- **Estimated effort**: Small

#### Node: graph-canvas
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: app-shell
- **Inputs**: React Flow docs
- **Outputs**: `src/components/graph/GraphCanvas.tsx`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: React Flow canvas with zoom/pan, fit-to-view, minimap
- **Estimated effort**: Small

#### Node: node-card
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: graph-canvas
- **Inputs**: NodeCard design spec
- **Outputs**: `src/components/graph/NodeCard.tsx`, `src/components/widgets/StatusBadge.tsx`, `src/components/widgets/AgentAvatar.tsx`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Custom React Flow node with type badge, agent, status, loop count
- **Estimated effort**: Medium

#### Node: edge-rendering
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: graph-canvas
- **Inputs**: React Flow edge docs
- **Outputs**: `src/components/graph/EdgeLabel.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Smoothstep edges, green for done, dashed red for blocked
- **Estimated effort**: Small

#### Node: layout-engine
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: node-card, edge-rendering
- **Inputs**: Dagre docs, parsed graph topology
- **Outputs**: `src/lib/layout.ts`, `src/lib/nodeMapper.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: 38+ AOA nodes render in correct topological order, no overlap, phases grouped
- **Estimated effort**: Medium

#### Node: ws-client
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: app-shell
- **Inputs**: WebSocket protocol
- **Outputs**: `src/hooks/useWebSocket.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Connects to ws://localhost:3032/ws, reconnects with exponential backoff
- **Estimated effort**: Small

#### Node: store-graph
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: ws-client
- **Inputs**: Zustand patterns
- **Outputs**: `src/stores/graphStore.ts`, `src/hooks/useGraph.ts`
- **Loop pattern**: one-shot
- **Success criteria**: Graph data from API stored in Zustand, React Flow nodes derived
- **Estimated effort**: Small

#### Node: store-events
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: ws-client
- **Inputs**: Event protocol types
- **Outputs**: `src/stores/eventStore.ts`, `src/hooks/useEventStream.ts`
- **Loop pattern**: one-shot
- **Success criteria**: Events buffered, sessions tracked, event rate calculated
- **Estimated effort**: Small

#### Node: store-ui
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: store-graph, store-events
- **Inputs**: UI interaction patterns
- **Outputs**: `src/stores/uiStore.ts`
- **Loop pattern**: one-shot
- **Success criteria**: Node selection, panel toggling, sidebar toggling
- **Estimated effort**: Trivial

#### Node: status-engine
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: store-ui
- **Inputs**: Event stream, dependencies, loop specs
- **Outputs**: `src/lib/statusEngine.ts`, `src/hooks/useNodeStatus.ts`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Node statuses update in real-time from event stream
- **Estimated effort**: Medium

#### Node: sidebar
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: layout-engine
- **Inputs**: Build phase data
- **Outputs**: Enhanced `src/components/layout/Sidebar.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Phase list with node counts, clicking phase zooms canvas
- **Estimated effort**: Small

#### Node: phase-progress
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: sidebar
- **Outputs**: `src/components/widgets/PhaseProgress.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Progress bar per phase
- **Estimated effort**: Trivial

#### Node: event-feed
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: sidebar
- **Outputs**: `src/components/widgets/EventFeed.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Scrolling event list, auto-scroll, clicking highlights correlated node
- **Estimated effort**: Small

#### Node: node-detail-panel
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: status-engine
- **Outputs**: `src/components/panels/NodeDetailPanel.tsx`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Click node → slide-out with all 8 spec fields + event history
- **Estimated effort**: Medium

#### Node: loop-panel
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: status-engine
- **Outputs**: `src/components/panels/LoopPanel.tsx`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Shows cycle step, iteration count, evaluator result, retry history
- **Estimated effort**: Medium

#### Node: session-panel
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: status-engine
- **Outputs**: `src/components/panels/SessionPanel.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Live event stream for selected session
- **Estimated effort**: Small

#### Node: shared-state-panel
- **Type**: feature
- **Agent**: frontend-developer
- **Depends on**: session-panel
- **Outputs**: `src/components/panels/SharedStatePanel.tsx`
- **Loop pattern**: one-shot
- **Success criteria**: Key-value table from shared state
- **Estimated effort**: Small

#### Node: hook-script
- **Type**: pattern-install
- **Agent**: (main context)
- **Depends on**: event-api
- **Outputs**: `~/Development/patterns/lighthouse/hook.sh`
- **Loop pattern**: plan-execute-verify
- **Success criteria**: Fire-and-forget POST to localhost:3032/api/events, never blocks Claude
- **Estimated effort**: Small

#### Node: pattern-install
- **Type**: pattern-install
- **Agent**: (main context)
- **Depends on**: hook-script
- **Outputs**: `~/Development/patterns/lighthouse/install.sh`
- **Loop pattern**: one-shot
- **Success criteria**: `install.sh /path/to/project` copies hook and patches settings.json
- **Estimated effort**: Small

#### Node: pattern-manifest
- **Type**: config
- **Agent**: (main context)
- **Depends on**: pattern-install
- **Outputs**: `~/Development/patterns/lighthouse/manifest.json`, `README.md`
- **Loop pattern**: one-shot
- **Success criteria**: Follows claudehooks manifest format
- **Estimated effort**: Trivial

#### Node: launch-script
- **Type**: config
- **Agent**: (main context)
- **Depends on**: pattern-manifest
- **Outputs**: `~/Development/patterns/lighthouse/launch.sh`
- **Loop pattern**: one-shot
- **Success criteria**: Starts server + frontend if not already running
- **Estimated effort**: Trivial

---

## Section 3: Loop Specifications

### Loop: graph-parser
- **Trigger**: db-setup complete
- **Inner cycle**:
  1. Discover: Read AOA graph-engineering.md, identify section patterns
  2. Plan: Design regex patterns for each section, define typed interfaces
  3. Execute: Implement multi-pass parser, test against AOA document
  4. Verify: All nodes, edges, loop specs, shared state, build phases correctly parsed
- **Evaluator**: Parsed output matches manual count of AOA graph elements
- **Retry**: On failure → fix regex patterns → re-test (max 3 cycles)
- **Stop condition**: 100% coverage of AOA graph-engineering.md

### Loop: correlator
- **Trigger**: journal-watcher and graph-parser complete
- **Inner cycle**:
  1. Discover: Analyze file path → node output relationships
  2. Plan: Build mapping rules (file paths → node IDs)
  3. Execute: Implement correlator with configurable rules
  4. Verify: Feed sample events, verify correct node correlation
- **Evaluator**: >80% of tool events on known paths correctly correlated
- **Retry**: On failure → expand rule set → re-test (max 3 cycles)
- **Stop condition**: Common tool patterns map to correct nodes

### Loop: layout-engine
- **Trigger**: node-card and edge-rendering complete
- **Inner cycle**:
  1. Discover: Read dagre docs, understand rank assignment
  2. Plan: Configure dagre for TB layout with phase grouping
  3. Execute: Implement layout computation
  4. Verify: Load AOA 38-node graph, verify no overlaps
- **Evaluator**: All nodes visible, no overlap, phases delineated
- **Retry**: On failure → adjust spacing → re-verify (max 3 cycles)
- **Stop condition**: All nodes render without overlap in correct order

### Loop: status-engine
- **Trigger**: store-ui complete
- **Inner cycle**:
  1. Discover: Analyze event patterns → node state transitions
  2. Plan: Define state machine rules
  3. Execute: Implement event-driven status computation
  4. Verify: Simulate events, verify correct transitions
- **Evaluator**: Status transitions match expected behavior
- **Retry**: On failure → refine heuristics → re-test (max 3 cycles)
- **Stop condition**: Real-time status updates correctly reflect activity

---

## Section 4: Shared State Schema

| Key | Type | Set by | Consumed by |
|-----|------|--------|-------------|
| project_path | string | scaffold | all nodes |
| frontend_port | number | port-claim | app-shell, e2e-test |
| backend_port | number | port-claim | event-api, ws-server, ws-client, hook-script |
| db_path | string | db-setup | event-api, graph-parser, correlator |
| parsed_graph | ParsedGraph | graph-parser | layout-engine, correlator, status-engine |
| ws_broadcast | function | ws-server | event-api, journal-watcher, correlator |
| react_flow_config | object | graph-canvas | node-card, edge-rendering, layout-engine |
| stores_initialized | boolean | store-ui | all panel/widget nodes |
| hook_path | string | hook-script | pattern-install, aoa-integration |

---

## Section 5: Build Phases

### Phase 0: Foundation
- [x] scaffold
- [x] port-claim

### Phase 1: Backend Core
- [ ] db-setup → event-api → ws-server → journal-watcher

### Phase 2: Parser + Frontend Shell (parallel)
**Track A (parser):**
- [x] graph-parser

**Track B (frontend):**
- [x] app-shell → [x] graph-canvas

### Phase 3: Graph Rendering (parallel)
**Track A (nodes):**
- [x] node-card

**Track B (edges):**
- [ ] edge-rendering

**Track C (WebSocket client):**
- [x] ws-client → [x] store-graph → [x] store-events → [x] store-ui

### Phase 4: Layout + Status
- [x] layout-engine
- [ ] correlator
- [ ] status-engine

### Phase 5: UI Panels + Sidebar (parallel)
**Track A (sidebar):**
- [ ] sidebar → phase-progress → [x] event-feed (MVP: embedded in main area)

**Track B (panels):**
- [ ] node-detail-panel → loop-panel → session-panel → shared-state-panel

### Phase 6: Pattern Distribution
- [ ] hook-script → pattern-install → pattern-manifest → launch-script

### Phase 7: Integration + Testing
- [ ] e2e-test
- [ ] aoa-integration
