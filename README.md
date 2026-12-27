# AssetFlow 📦

**Enterprise Asset & Resource Management System**

## 🌟 Overall Vision

The vision for AssetFlow is to simplify and digitize how organizations track, allocate, and maintain their physical assets and shared resources through a centralized ERP platform. It aims to reduce manual tracking inefficiencies by enabling structured asset lifecycles, centralized resource booking, and real-time visibility into asset condition and ownership.

## 🎯 Mission

To build a user-centric, responsive application that simplifies asset and resource management for any organization. The platform provides intuitive tools to:

- Set up departments, asset categories, and employee directories.
- Register and track assets through their full lifecycle.
- Allocate assets and handle booking conflicts.
- Run structured maintenance approval workflows and audit cycles.
- Get notified of overdue returns, bookings, and maintenance events.

## 🚀 Key Features

### 1. Authentication & Onboarding

- **Signup:** Creates an Employee account automatically (no self-assigned roles).
- **Admin Promotion:** Admins promote users to Department Heads or Asset Managers.

### 2. Operational Dashboard

- Real-time KPI cards (Assets Available, Allocated, Active Bookings).
- Highlights for overdue returns and upcoming maintenance.
- Quick actions for registering assets, booking resources, and raising maintenance requests.

### 3. Organization Master Setup

- **Departments:** Create, edit, assign heads, and build hierarchies.
- **Asset Categories:** Define categories with optional custom fields (e.g., warranty).
- **Employee Directory:** Centralized employee management and role assignment.

### 4. Asset Registration & Directory

- Register assets with auto-generated tags (e.g., AF-0001), serial numbers, and condition.
- Track lifecycle statuses: _Available, Allocated, Reserved, Under Maintenance, Lost, Retired, Disposed_.
- Comprehensive search via asset tag, serial number, or QR code.

### 5. Allocation & Transfer Management

- Allocate assets with conflict prevention (blocks double-allocation).
- Structured transfer requests and approval workflows.
- Check-in flows capturing return condition notes.

### 6. Resource Booking

- Time-slot booking for shared resources via Calendar view.
- Strict overlap validation to prevent double-booking.
- Automated reminders before booking slots begin.

### 7. Maintenance Workflows

- Submit maintenance requests with priority and photo attachments.
- Approval workflow before the asset is marked as _Under Maintenance_.
- Full maintenance history tracking per asset.

### 8. Structured Audit Cycles

- Create audit cycles for specific departments or date ranges.
- Assigned auditors verify assets as _Verified_, _Missing_, or _Damaged_.
- Auto-generated discrepancy reports for resolution.

### 9. Reports & Analytics

- Insights on asset utilization, maintenance frequency, and department allocations.
- Resource booking heatmaps and exportable operational reports.

### 10. Activity Logs & Notifications

- System-wide notifications for assignments, approvals, and overdue alerts.
- Complete audit logs detailing all administrative and employee actions.

## 👥 User Roles

- **Admin:** Manages master data (departments, categories, roles), audit cycles, and organization-wide analytics.
- **Asset Manager:** Registers assets, approves transfers/maintenance/returns, and resolves audit discrepancies.
- **Department Head:** Views departmental assets, approves internal transfers, and books shared resources for the department.
- **Employee:** Views personal allocations, books resources, raises maintenance requests, and initiates transfers.

## 🔄 Basic Workflow Overview

1. **Setup:** Admin sets up departments, categories, and assigns roles.
2. **Registration:** Asset Manager registers assets (Status: Available).
3. **Allocation:** Assets are allocated or marked as shared resources. Transfer requests handle conflicts.
4. **Booking:** Employees book shared resources; the system prevents overlapping time slots.
5. **Maintenance:** Damaged assets go through a requested/approved repair workflow.
6. **Auditing:** Periodic audit cycles verify asset presence and condition.
7. **Tracking:** All activities generate notifications, logs, and analytics.

## 🎨 Design Mockup

Explore the UI/UX conceptual design (POC) here:
[AssetFlow Excalidraw Mockup](https://app.excalidraw.com/l/65VNwvy7c4X/5ceOBMjbDby)

---

_Developed for Hackathon_

<!--TRACKER_START-->
### Project snapshot

**Total commits:** 32

**Contributors:** Swayam Patel (15) · Jalisa Malik (13) · Trupal (4)

**Languages:** TypeScript 92.8% · PLpgSQL 6.1% · CSS 1.0% · JavaScript 0.1%

### Latest commits

| Commit | Message | Author | Date |
|---|---|---|---|
| [`9b944c6`](https://github.com/jalisa2106/asset-flow/commit/9b944c6ae12e2e3ee9c3313b06f3e039138a39d9) | ci: add README tracker | Jalisa Malik | 2026-12-27 |
| [`ec5573b`](https://github.com/jalisa2106/asset-flow/commit/ec5573b560a37f2bd8537881bcbd968d29b35725) | feat and fix: the backend is now in sync with the frontend completely, f | Swayam Patel | 2026-07-12 |
| [`a8e7faa`](https://github.com/jalisa2106/asset-flow/commit/a8e7faa9634c76beb48f1a747219e83bc4d24105) | [200~The build is stable, authentication is functioning as expected, an | Swayam Patel | 2026-07-12 |
| [`daf2603`](https://github.com/jalisa2106/asset-flow/commit/daf2603914cce38ad7c61f1a3cf645ba63a9cc27) | feat and fix: the authentication now works | Swayam Patel | 2026-07-12 |
| [`f82e924`](https://github.com/jalisa2106/asset-flow/commit/f82e924b98f031229c73e56782841026082e8736) | feat: implemented odd tasks for the module integrations | Jalisa Malik | 2026-07-12 |
| [`914287d`](https://github.com/jalisa2106/asset-flow/commit/914287d2df219264619f76df68eb25e899555e08) | feature : implemented backend on even pages | Trupal | 2026-07-12 |
| [`f5dd0d4`](https://github.com/jalisa2106/asset-flow/commit/f5dd0d42e68a6f5019dacd1e5669fcaa8bcba8c1) | feat: implemented auth | Swayam Patel | 2026-07-12 |
| [`80c7d17`](https://github.com/jalisa2106/asset-flow/commit/80c7d174d688b8357ed7bd021dc2363299414f63) | error fixes | Jalisa Malik | 2026-07-12 |
| [`58b336d`](https://github.com/jalisa2106/asset-flow/commit/58b336d806cb152790e3b6728ad1d8f87dcf0c83) | feat: implemented auth logicogics, made the integration skills file | Swayam Patel | 2026-07-12 |
| [`26327d1`](https://github.com/jalisa2106/asset-flow/commit/26327d18bd16798d37dadeb3328e083f2d2081e7) | fix: fixed readability of booked slots overlay in case of conflicts | Swayam Patel | 2026-07-12 |

<sub>Tracker last ran: 27 Dec 2026, 04:29 PM IST</sub>
<!--TRACKER_END-->
