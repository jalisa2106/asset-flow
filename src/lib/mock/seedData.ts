import type { Role } from '@/lib/constants';

export interface DemoDepartment {
  id: string;
  name: string;
  head_employee_id: string | null;
  parent_department_id: string | null;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface DemoCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface DemoEmployee {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  department_id: string | null;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface DemoAsset {
  id: string;
  asset_tag: string;
  name: string;
  category_id: string;
  department_id: string | null;
  serial_number: string | null;
  acquisition_date: string | null;
  acquisition_cost: number | null;
  condition: string;
  location: string | null;
  is_bookable: boolean;
  status:
    | 'Available'
    | 'Allocated'
    | 'Reserved'
    | 'Under Maintenance'
    | 'Lost'
    | 'Retired'
    | 'Disposed';
  created_at: string;
}

export interface DemoAllocation {
  id: string;
  asset_id: string;
  employee_id: string | null;
  department_id: string | null;
  allocated_at: string;
  returned_at: string | null;
  expected_return_date: string | null;
  status: 'Active' | 'Returned';
  notes: string | null;
}

export interface DemoTransferRequest {
  id: string;
  allocation_id: string;
  asset_id: string;
  from_employee_id: string | null;
  to_employee_id: string;
  reason: string | null;
  status: 'Requested' | 'Approved' | 'Rejected';
  approved_by: string | null;
  created_at: string;
}

export interface DemoBooking {
  id: string;
  resource_asset_id: string;
  booked_by: string;
  booked_for_department_id: string | null;
  starts_at: string;
  ends_at: string;
  status: 'Confirmed' | 'Cancelled';
  created_at: string;
}

export interface DemoMaintenanceRequest {
  id: string;
  asset_id: string;
  reported_by: string;
  issue_description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Pending' | 'Approved' | 'Rejected' | 'In Progress' | 'Resolved';
  technician_name: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DemoAuditCycle {
  id: string;
  name: string;
  department_id: string | null;
  scope_location: string | null;
  start_date: string;
  end_date: string;
  status: 'Open' | 'Closed';
  assigned_auditors: string[];
  created_at: string;
}

export interface DemoAuditItem {
  id: string;
  cycle_id: string;
  asset_id: string;
  verification: 'Pending' | 'Verified' | 'Missing' | 'Damaged';
  notes: string | null;
  verified_at: string | null;
}

export interface DemoNotification {
  id: string;
  recipient_id: string | null;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface DemoActivityLog {
  id: string;
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface DemoDatabase {
  departments: DemoDepartment[];
  categories: DemoCategory[];
  employees: DemoEmployee[];
  assets: DemoAsset[];
  allocations: DemoAllocation[];
  transfer_requests: DemoTransferRequest[];
  bookings: DemoBooking[];
  maintenance_requests: DemoMaintenanceRequest[];
  audit_cycles: DemoAuditCycle[];
  audit_items: DemoAuditItem[];
  notifications: DemoNotification[];
  activity_log: DemoActivityLog[];
}

// Deterministic RFC 4122 UUIDs so zod .uuid() validators accept all seeded records.
export const IDS = {
  dept: {
    engineering: '10000000-0000-4000-8000-000000000001',
    operations: '10000000-0000-4000-8000-000000000002',
    clinical: '10000000-0000-4000-8000-000000000003',
    admin: '10000000-0000-4000-8000-000000000004',
  },
  cat: {
    it: '20000000-0000-4000-8000-000000000001',
    rooms: '20000000-0000-4000-8000-000000000002',
    vehicles: '20000000-0000-4000-8000-000000000003',
    lab: '20000000-0000-4000-8000-000000000004',
  },
  emp: {
    admin: '30000000-0000-4000-8000-000000000001',
    manager: '30000000-0000-4000-8000-000000000002',
    deptHead: '30000000-0000-4000-8000-000000000003',
    employee: '30000000-0000-4000-8000-000000000004',
    samira: '30000000-0000-4000-8000-000000000005',
    david: '30000000-0000-4000-8000-000000000006',
  },
  asset: {
    macbook1: '40000000-0000-4000-8000-000000000001',
    macbook2: '40000000-0000-4000-8000-000000000002',
    monitor1: '40000000-0000-4000-8000-000000000003',
    ipad1: '40000000-0000-4000-8000-000000000004',
    boardroomA: '40000000-0000-4000-8000-000000000005',
    studioRoom: '40000000-0000-4000-8000-000000000006',
    fleetVan: '40000000-0000-4000-8000-000000000007',
    scanner: '40000000-0000-4000-8000-000000000008',
    projector: '40000000-0000-4000-8000-000000000009',
    thinkpad: '40000000-0000-4000-8000-000000000010',
    printer: '40000000-0000-4000-8000-000000000011',
    sensorKit: '40000000-0000-4000-8000-000000000012',
  },
  audit: {
    q4Hq: '70000000-0000-4000-8000-000000000001',
    q3Ops: '70000000-0000-4000-8000-000000000002',
  },
} as const;

export const DEMO_USERS: Array<{
  id: string;
  full_name: string;
  email: string;
  role: Role;
  department_id: string | null;
  status: 'Active';
  description: string;
}> = [
  {
    id: IDS.emp.admin,
    full_name: 'Maya Patel',
    email: 'admin@assetflow.demo',
    role: 'Admin',
    department_id: IDS.dept.admin,
    status: 'Active',
    description: 'Full access: org setup, roles, audits & analytics',
  },
  {
    id: IDS.emp.manager,
    full_name: 'Marcus Chen',
    email: 'manager@assetflow.demo',
    role: 'Asset Manager',
    department_id: IDS.dept.operations,
    status: 'Active',
    description: 'Assets, allocations, transfers, maintenance & audits',
  },
  {
    id: IDS.emp.deptHead,
    full_name: 'Elena Rostova',
    email: 'depthead@assetflow.demo',
    role: 'Department Head',
    department_id: IDS.dept.engineering,
    status: 'Active',
    description: 'Department oversight, transfer approvals & reports',
  },
  {
    id: IDS.emp.employee,
    full_name: 'Jordan Brooks',
    email: 'employee@assetflow.demo',
    role: 'Employee',
    department_id: IDS.dept.engineering,
    status: 'Active',
    description: 'View assigned assets, book rooms & raise maintenance',
  },
];

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

function dateOffset(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().split('T')[0];
}

function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedDatabase(): DemoDatabase {
  return {
    departments: [
      {
        id: IDS.dept.engineering,
        name: 'Engineering',
        head_employee_id: IDS.emp.deptHead,
        parent_department_id: null,
        status: 'Active',
        created_at: daysAgo(180),
      },
      {
        id: IDS.dept.operations,
        name: 'Operations',
        head_employee_id: IDS.emp.manager,
        parent_department_id: null,
        status: 'Active',
        created_at: daysAgo(180),
      },
      {
        id: IDS.dept.clinical,
        name: 'Clinical Services',
        head_employee_id: IDS.emp.samira,
        parent_department_id: null,
        status: 'Active',
        created_at: daysAgo(150),
      },
      {
        id: IDS.dept.admin,
        name: 'Administration',
        head_employee_id: IDS.emp.admin,
        parent_department_id: null,
        status: 'Active',
        created_at: daysAgo(200),
      },
    ],
    categories: [
      {
        id: IDS.cat.it,
        name: 'IT Equipment',
        code: 'IT',
        description: 'Laptops, monitors, tablets, and office computing hardware',
        status: 'Active',
        created_at: daysAgo(180),
      },
      {
        id: IDS.cat.rooms,
        name: 'Meeting Rooms',
        code: 'MR',
        description: 'Shared conference rooms, studios, and training spaces',
        status: 'Active',
        created_at: daysAgo(180),
      },
      {
        id: IDS.cat.vehicles,
        name: 'Fleet Vehicles',
        code: 'VH',
        description: 'Company electric vans and field-service vehicles',
        status: 'Active',
        created_at: daysAgo(160),
      },
      {
        id: IDS.cat.lab,
        name: 'Lab & Field Gear',
        code: 'LF',
        description: 'Diagnostic scanners, sensor kits, and specialized instruments',
        status: 'Active',
        created_at: daysAgo(120),
      },
    ],
    employees: [
      {
        id: IDS.emp.admin,
        full_name: 'Maya Patel',
        email: 'admin@assetflow.demo',
        role: 'Admin',
        department_id: IDS.dept.admin,
        status: 'Active',
        created_at: daysAgo(200),
      },
      {
        id: IDS.emp.manager,
        full_name: 'Marcus Chen',
        email: 'manager@assetflow.demo',
        role: 'Asset Manager',
        department_id: IDS.dept.operations,
        status: 'Active',
        created_at: daysAgo(170),
      },
      {
        id: IDS.emp.deptHead,
        full_name: 'Elena Rostova',
        email: 'depthead@assetflow.demo',
        role: 'Department Head',
        department_id: IDS.dept.engineering,
        status: 'Active',
        created_at: daysAgo(165),
      },
      {
        id: IDS.emp.employee,
        full_name: 'Jordan Brooks',
        email: 'employee@assetflow.demo',
        role: 'Employee',
        department_id: IDS.dept.engineering,
        status: 'Active',
        created_at: daysAgo(140),
      },
      {
        id: IDS.emp.samira,
        full_name: 'Samira Khan',
        email: 'samira.khan@assetflow.demo',
        role: 'Department Head',
        department_id: IDS.dept.clinical,
        status: 'Active',
        created_at: daysAgo(135),
      },
      {
        id: IDS.emp.david,
        full_name: 'David Okafor',
        email: 'david.okafor@assetflow.demo',
        role: 'Employee',
        department_id: IDS.dept.operations,
        status: 'Active',
        created_at: daysAgo(100),
      },
    ],
    assets: [
      {
        id: IDS.asset.macbook1,
        asset_tag: 'AST-IT-1001',
        name: 'MacBook Pro 16" M3 Max',
        category_id: IDS.cat.it,
        department_id: IDS.dept.engineering,
        serial_number: 'SN-MBP-88412',
        acquisition_date: '2025-11-12',
        acquisition_cost: 3499,
        condition: 'Excellent',
        location: 'HQ Floor 3 - Eng Bay',
        is_bookable: false,
        status: 'Allocated',
        created_at: daysAgo(120),
      },
      {
        id: IDS.asset.macbook2,
        asset_tag: 'AST-IT-1002',
        name: 'MacBook Air 15" M3',
        category_id: IDS.cat.it,
        department_id: IDS.dept.engineering,
        serial_number: 'SN-MBA-22104',
        acquisition_date: '2026-01-20',
        acquisition_cost: 1699,
        condition: 'Good',
        location: 'HQ Floor 3 - Storage',
        is_bookable: false,
        status: 'Available',
        created_at: daysAgo(90),
      },
      {
        id: IDS.asset.monitor1,
        asset_tag: 'AST-IT-1003',
        name: 'Dell UltraSharp 32" 4K',
        category_id: IDS.cat.it,
        department_id: IDS.dept.engineering,
        serial_number: 'SN-DUS-55320',
        acquisition_date: '2025-09-05',
        acquisition_cost: 920,
        condition: 'Good',
        location: 'HQ Floor 3 - Desk 14',
        is_bookable: false,
        status: 'Allocated',
        created_at: daysAgo(140),
      },
      {
        id: IDS.asset.ipad1,
        asset_tag: 'AST-IT-1004',
        name: 'iPad Pro 13" Field Kit',
        category_id: IDS.cat.it,
        department_id: IDS.dept.operations,
        serial_number: 'SN-IPD-77401',
        acquisition_date: '2025-10-15',
        acquisition_cost: 1299,
        condition: 'Good',
        location: 'Operations Hub',
        is_bookable: false,
        status: 'Allocated',
        created_at: daysAgo(110),
      },
      {
        id: IDS.asset.boardroomA,
        asset_tag: 'AST-MR-2001',
        name: 'Boardroom A (12 Seats)',
        category_id: IDS.cat.rooms,
        department_id: IDS.dept.admin,
        serial_number: null,
        acquisition_date: '2024-06-01',
        acquisition_cost: null,
        condition: 'Excellent',
        location: 'HQ Floor 4 - North Wing',
        is_bookable: true,
        status: 'Available',
        created_at: daysAgo(180),
      },
      {
        id: IDS.asset.studioRoom,
        asset_tag: 'AST-MR-2002',
        name: 'Studio Conference Room',
        category_id: IDS.cat.rooms,
        department_id: IDS.dept.engineering,
        serial_number: null,
        acquisition_date: '2024-08-14',
        acquisition_cost: null,
        condition: 'Good',
        location: 'HQ Floor 3 - West Wing',
        is_bookable: true,
        status: 'Reserved',
        created_at: daysAgo(175),
      },
      {
        id: IDS.asset.fleetVan,
        asset_tag: 'AST-VH-3001',
        name: 'Fleet EV Van #2',
        category_id: IDS.cat.vehicles,
        department_id: IDS.dept.operations,
        serial_number: 'VIN-EV2025-9910',
        acquisition_date: '2025-05-10',
        acquisition_cost: 48500,
        condition: 'Good',
        location: 'Garage Level B1 - Bay 4',
        is_bookable: true,
        status: 'Available',
        created_at: daysAgo(150),
      },
      {
        id: IDS.asset.scanner,
        asset_tag: 'AST-LF-4001',
        name: 'Portable Ultrasound Scanner',
        category_id: IDS.cat.lab,
        department_id: IDS.dept.clinical,
        serial_number: 'SN-MED-30198',
        acquisition_date: '2025-03-22',
        acquisition_cost: 14200,
        condition: 'Fair',
        location: 'Clinical Wing - Room 204',
        is_bookable: false,
        status: 'Under Maintenance',
        created_at: daysAgo(130),
      },
      {
        id: IDS.asset.projector,
        asset_tag: 'AST-IT-1005',
        name: 'Epson Laser Projector 4K',
        category_id: IDS.cat.it,
        department_id: IDS.dept.admin,
        serial_number: 'SN-EPS-44219',
        acquisition_date: '2025-02-11',
        acquisition_cost: 2150,
        condition: 'Good',
        location: 'HQ Floor 4 - AV Closet',
        is_bookable: false,
        status: 'Available',
        created_at: daysAgo(105),
      },
      {
        id: IDS.asset.thinkpad,
        asset_tag: 'AST-IT-1006',
        name: 'ThinkPad X1 Carbon Gen 12',
        category_id: IDS.cat.it,
        department_id: IDS.dept.operations,
        serial_number: 'SN-LNV-66310',
        acquisition_date: '2025-07-08',
        acquisition_cost: 1899,
        condition: 'Good',
        location: 'Operations Hub - Locker 3',
        is_bookable: false,
        status: 'Allocated',
        created_at: daysAgo(95),
      },
      {
        id: IDS.asset.printer,
        asset_tag: 'AST-IT-1007',
        name: 'HP LaserJet Enterprise M611',
        category_id: IDS.cat.it,
        department_id: IDS.dept.admin,
        serial_number: 'SN-HPL-11022',
        acquisition_date: '2022-04-01',
        acquisition_cost: 1350,
        condition: 'Worn',
        location: 'HQ Floor 2 - Archive',
        is_bookable: false,
        status: 'Retired',
        created_at: daysAgo(210),
      },
      {
        id: IDS.asset.sensorKit,
        asset_tag: 'AST-LF-4002',
        name: 'Environmental Sensor Kit B',
        category_id: IDS.cat.lab,
        department_id: IDS.dept.clinical,
        serial_number: 'SN-SNS-90814',
        acquisition_date: '2025-08-19',
        acquisition_cost: 780,
        condition: 'Damaged',
        location: 'Clinical Wing - Storage',
        is_bookable: false,
        status: 'Lost',
        created_at: daysAgo(85),
      },
    ],
    allocations: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        asset_id: IDS.asset.macbook1,
        employee_id: IDS.emp.employee,
        department_id: IDS.dept.engineering,
        allocated_at: daysAgo(45),
        returned_at: null,
        expected_return_date: dateOffset(45),
        status: 'Active',
        notes: 'Primary engineering workstation.',
      },
      {
        id: '50000000-0000-4000-8000-000000000002',
        asset_id: IDS.asset.monitor1,
        employee_id: IDS.emp.employee,
        department_id: IDS.dept.engineering,
        allocated_at: daysAgo(42),
        returned_at: null,
        expected_return_date: dateOffset(-5), // Overdue return for dashboard KPI demo
        status: 'Active',
        notes: 'Desk monitor loan; return requested after office move.',
      },
      {
        id: '50000000-0000-4000-8000-000000000003',
        asset_id: IDS.asset.ipad1,
        employee_id: IDS.emp.david,
        department_id: IDS.dept.operations,
        allocated_at: daysAgo(30),
        returned_at: null,
        expected_return_date: dateOffset(-2), // Overdue return
        status: 'Active',
        notes: 'Field inspection tablet.',
      },
      {
        id: '50000000-0000-4000-8000-000000000004',
        asset_id: IDS.asset.thinkpad,
        employee_id: IDS.emp.manager,
        department_id: IDS.dept.operations,
        allocated_at: daysAgo(20),
        returned_at: null,
        expected_return_date: dateOffset(60),
        status: 'Active',
        notes: 'Backup operations laptop.',
      },
      {
        id: '50000000-0000-4000-8000-000000000005',
        asset_id: IDS.asset.macbook2,
        employee_id: IDS.emp.deptHead,
        department_id: IDS.dept.engineering,
        allocated_at: daysAgo(80),
        returned_at: daysAgo(15),
        expected_return_date: dateOffset(-20),
        status: 'Returned',
        notes: 'Returned in good condition after travel cycle.',
      },
    ],
    transfer_requests: [
      {
        id: '55000000-0000-4000-8000-000000000001',
        allocation_id: '50000000-0000-4000-8000-000000000001',
        asset_id: IDS.asset.macbook1,
        from_employee_id: IDS.emp.employee,
        to_employee_id: IDS.emp.deptHead,
        reason: 'Needed for upcoming client architecture workshop.',
        status: 'Requested',
        approved_by: null,
        created_at: daysAgo(2),
      },
      {
        id: '55000000-0000-4000-8000-000000000002',
        allocation_id: '50000000-0000-4000-8000-000000000004',
        asset_id: IDS.asset.thinkpad,
        from_employee_id: IDS.emp.david,
        to_employee_id: IDS.emp.manager,
        reason: 'Reassigned for inventory audit season.',
        status: 'Approved',
        approved_by: IDS.emp.admin,
        created_at: daysAgo(21),
      },
    ],
    bookings: [
      {
        id: '60000000-0000-4000-8000-000000000001',
        resource_asset_id: IDS.asset.boardroomA,
        booked_by: IDS.emp.deptHead,
        booked_for_department_id: IDS.dept.engineering,
        starts_at: todayAt(9, 0),
        ends_at: todayAt(10, 30),
        status: 'Confirmed',
        created_at: daysAgo(3),
      },
      {
        id: '60000000-0000-4000-8000-000000000002',
        resource_asset_id: IDS.asset.boardroomA,
        booked_by: IDS.emp.employee,
        booked_for_department_id: IDS.dept.engineering,
        starts_at: todayAt(11, 0),
        ends_at: todayAt(12, 0),
        status: 'Confirmed',
        created_at: daysAgo(1),
      },
      {
        id: '60000000-0000-4000-8000-000000000003',
        resource_asset_id: IDS.asset.studioRoom,
        booked_by: IDS.emp.samira,
        booked_for_department_id: IDS.dept.clinical,
        starts_at: todayAt(14, 0),
        ends_at: todayAt(15, 30),
        status: 'Confirmed',
        created_at: daysAgo(2),
      },
      {
        id: '60000000-0000-4000-8000-000000000004',
        resource_asset_id: IDS.asset.fleetVan,
        booked_by: IDS.emp.david,
        booked_for_department_id: IDS.dept.operations,
        starts_at: todayAt(13, 0),
        ends_at: todayAt(17, 0),
        status: 'Confirmed',
        created_at: daysAgo(1),
      },
    ],
    maintenance_requests: [
      {
        id: '65000000-0000-4000-8000-000000000001',
        asset_id: IDS.asset.scanner,
        reported_by: IDS.emp.samira,
        issue_description: 'Display flickers intermittently during probe calibration.',
        priority: 'High',
        status: 'In Progress',
        technician_name: 'Aria Gomez (Biomed Field Tech)',
        resolution_notes: null,
        created_at: daysAgo(6),
        updated_at: daysAgo(2),
      },
      {
        id: '65000000-0000-4000-8000-000000000002',
        asset_id: IDS.asset.projector,
        reported_by: IDS.emp.employee,
        issue_description: 'HDMI input port loose; drops signal on motion.',
        priority: 'Medium',
        status: 'Pending',
        technician_name: null,
        resolution_notes: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: '65000000-0000-4000-8000-000000000003',
        asset_id: IDS.asset.fleetVan,
        reported_by: IDS.emp.david,
        issue_description: 'Scheduled 20,000 km tire rotation and brake pad check.',
        priority: 'Low',
        status: 'Approved',
        technician_name: null,
        resolution_notes: null,
        created_at: daysAgo(3),
        updated_at: daysAgo(1),
      },
      {
        id: '65000000-0000-4000-8000-000000000004',
        asset_id: IDS.asset.macbook2,
        reported_by: IDS.emp.deptHead,
        issue_description: 'Replaced worn USB-C charging cable and cleaned fan vents.',
        priority: 'Low',
        status: 'Resolved',
        technician_name: 'IT Helpdesk - Leo Kim',
        resolution_notes: 'Verified battery health at 98%.',
        created_at: daysAgo(18),
        updated_at: daysAgo(14),
      },
    ],
    audit_cycles: [
      {
        id: IDS.audit.q4Hq,
        name: 'Q4 HQ Engineering & IT Audit',
        department_id: IDS.dept.engineering,
        scope_location: 'HQ Floor 3',
        start_date: dateOffset(-7),
        end_date: dateOffset(7),
        status: 'Open',
        assigned_auditors: [IDS.emp.manager, IDS.emp.deptHead],
        created_at: daysAgo(7),
      },
      {
        id: IDS.audit.q3Ops,
        name: 'Q3 Operations Reconciliation',
        department_id: IDS.dept.operations,
        scope_location: 'Operations Hub',
        start_date: dateOffset(-60),
        end_date: dateOffset(-45),
        status: 'Closed',
        assigned_auditors: [IDS.emp.admin],
        created_at: daysAgo(60),
      },
    ],
    audit_items: [
      {
        id: '75000000-0000-4000-8000-000000000001',
        cycle_id: IDS.audit.q4Hq,
        asset_id: IDS.asset.macbook1,
        verification: 'Verified',
        notes: 'Serial number matches register.',
        verified_at: daysAgo(3),
      },
      {
        id: '75000000-0000-4000-8000-000000000002',
        cycle_id: IDS.audit.q4Hq,
        asset_id: IDS.asset.macbook2,
        verification: 'Pending',
        notes: null,
        verified_at: null,
      },
      {
        id: '75000000-0000-4000-8000-000000000003',
        cycle_id: IDS.audit.q4Hq,
        asset_id: IDS.asset.monitor1,
        verification: 'Damaged',
        notes: 'Minor scratch on bezel, display works.',
        verified_at: daysAgo(2),
      },
      {
        id: '75000000-0000-4000-8000-000000000004',
        cycle_id: IDS.audit.q4Hq,
        asset_id: IDS.asset.studioRoom,
        verification: 'Verified',
        notes: 'AV panel and seating checked.',
        verified_at: daysAgo(1),
      },
      {
        id: '75000000-0000-4000-8000-000000000005',
        cycle_id: IDS.audit.q3Ops,
        asset_id: IDS.asset.ipad1,
        verification: 'Verified',
        notes: 'Signed off by Operations.',
        verified_at: daysAgo(46),
      },
      {
        id: '75000000-0000-4000-8000-000000000006',
        cycle_id: IDS.audit.q3Ops,
        asset_id: IDS.asset.fleetVan,
        verification: 'Verified',
        notes: 'Odometer recorded at 19,200 km.',
        verified_at: daysAgo(46),
      },
    ],
    notifications: [
      {
        id: '80000000-0000-4000-8000-000000000001',
        recipient_id: null,
        type: 'overdue_return',
        message: 'Dell UltraSharp 32" 4K (AST-IT-1003) is overdue for return by Jordan Brooks.',
        is_read: false,
        created_at: daysAgo(1),
      },
      {
        id: '80000000-0000-4000-8000-000000000002',
        recipient_id: null,
        type: 'transfer_approved',
        message: 'Transfer request submitted for MacBook Pro 16" M3 Max (AST-IT-1001).',
        is_read: false,
        created_at: daysAgo(2),
      },
      {
        id: '80000000-0000-4000-8000-000000000003',
        recipient_id: null,
        type: 'maintenance_approved',
        message: 'Maintenance request for Fleet EV Van #2 was approved and awaits technician assignment.',
        is_read: false,
        created_at: daysAgo(2),
      },
      {
        id: '80000000-0000-4000-8000-000000000004',
        recipient_id: null,
        type: 'audit_discrepancy',
        message: 'Audit item flagged Damaged: Dell UltraSharp 32" 4K in Q4 HQ Audit.',
        is_read: true,
        created_at: daysAgo(2),
      },
      {
        id: '80000000-0000-4000-8000-000000000005',
        recipient_id: null,
        type: 'booking_confirmed',
        message: 'Boardroom A booked for today 11:00–12:00 by Jordan Brooks.',
        is_read: true,
        created_at: daysAgo(1),
      },
      {
        id: '80000000-0000-4000-8000-000000000006',
        recipient_id: null,
        type: 'asset_assigned',
        message: 'ThinkPad X1 Carbon Gen 12 (AST-IT-1006) assigned to Marcus Chen.',
        is_read: true,
        created_at: daysAgo(20),
      },
    ],
    activity_log: [
      {
        id: '90000000-0000-4000-8000-000000000001',
        actor_id: IDS.emp.employee,
        action: 'maintenance.created',
        entity_type: 'maintenance_request',
        entity_id: '65000000-0000-4000-8000-000000000002',
        created_at: daysAgo(1),
      },
      {
        id: '90000000-0000-4000-8000-000000000002',
        actor_id: IDS.emp.employee,
        action: 'booking.created',
        entity_type: 'booking',
        entity_id: '60000000-0000-4000-8000-000000000002',
        created_at: daysAgo(1),
      },
      {
        id: '90000000-0000-4000-8000-000000000003',
        actor_id: IDS.emp.manager,
        action: 'maintenance.approved',
        entity_type: 'maintenance_request',
        entity_id: '65000000-0000-4000-8000-000000000003',
        created_at: daysAgo(1),
      },
      {
        id: '90000000-0000-4000-8000-000000000004',
        actor_id: IDS.emp.deptHead,
        action: 'transfer.requested',
        entity_type: 'transfer_request',
        entity_id: '55000000-0000-4000-8000-000000000001',
        created_at: daysAgo(2),
      },
      {
        id: '90000000-0000-4000-8000-000000000005',
        actor_id: IDS.emp.manager,
        action: 'audit.item_verified',
        entity_type: 'audit_item',
        entity_id: '75000000-0000-4000-8000-000000000003',
        created_at: daysAgo(2),
      },
      {
        id: '90000000-0000-4000-8000-000000000006',
        actor_id: IDS.emp.manager,
        action: 'maintenance.assigned',
        entity_type: 'maintenance_request',
        entity_id: '65000000-0000-4000-8000-000000000001',
        created_at: daysAgo(2),
      },
      {
        id: '90000000-0000-4000-8000-000000000007',
        actor_id: IDS.emp.admin,
        action: 'audit.created',
        entity_type: 'audit_cycle',
        entity_id: IDS.audit.q4Hq,
        created_at: daysAgo(7),
      },
      {
        id: '90000000-0000-4000-8000-000000000008',
        actor_id: IDS.emp.manager,
        action: 'allocation.returned',
        entity_type: 'allocation',
        entity_id: '50000000-0000-4000-8000-000000000005',
        created_at: daysAgo(15),
      },
    ],
  };
}
