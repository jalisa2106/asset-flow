import { useAuthStore } from '@/store/authStore';
import { can } from '@/lib/permissions';
import {
  DEMO_USERS,
  type DemoAsset,
  type DemoDatabase,
} from './seedData';
import {
  delay,
  generateId,
  jsonResponse,
  loadDemoDb,
  saveDemoDb,
} from './store';

function parseBody(init?: RequestInit): Record<string, unknown> {
  if (!init?.body) return {};
  if (typeof init.body === 'string') {
    try {
      return JSON.parse(init.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

function getCurrentActorId(db: DemoDatabase): string {
  const profile = useAuthStore.getState().profile;
  if (profile?.id) return profile.id;
  return db.employees[0]?.id ?? DEMO_USERS[0].id;
}

function addActivity(
  db: DemoDatabase,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, unknown>
) {
  db.activity_log.unshift({
    id: generateId(),
    actor_id: getCurrentActorId(db),
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
    created_at: new Date().toISOString(),
  });
}

function addNotification(db: DemoDatabase, type: string, message: string) {
  db.notifications.unshift({
    id: generateId(),
    recipient_id: null,
    type,
    message,
    is_read: false,
    created_at: new Date().toISOString(),
  });
}

function enrichAsset(db: DemoDatabase, asset: DemoAsset) {
  const category = db.categories.find((c) => c.id === asset.category_id) ?? null;
  const department = db.departments.find((d) => d.id === asset.department_id) ?? null;
  return {
    ...asset,
    asset_categories: category ? { id: category.id, name: category.name, code: category.code } : null,
    category: category ? { id: category.id, name: category.name, code: category.code } : null,
    departments: department ? { id: department.id, name: department.name } : null,
    department: department ? { id: department.id, name: department.name } : null,
  };
}

function generateAssetTag(db: DemoDatabase, categoryId: string): string {
  const cat = db.categories.find((c) => c.id === categoryId);
  const code = cat?.code || 'GN';
  const count = db.assets.length + 1001;
  return `AST-${code}-${count}`;
}

export async function handleMockApiRequest(
  input: RequestInfo,
  init?: RequestInit
): Promise<Response> {
  await delay(120, 260);

  const rawUrl = typeof input === 'string' ? input : input.url;
  const url = new URL(rawUrl, 'http://demo.local');
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = (init?.method || 'GET').toUpperCase();
  const body = parseBody(init);
  const db = loadDemoDb();
  const currentProfile = useAuthStore.getState().profile;

  // --- AUTH ---
  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const matched =
      db.employees.find((e) => e.email.toLowerCase() === email) ||
      DEMO_USERS.find((u) => u.email.toLowerCase() === email) ||
      db.employees[0];

    const profile = {
      id: matched.id,
      full_name: matched.full_name,
      role: matched.role,
      department_id: matched.department_id,
      status: matched.status,
    };
    return jsonResponse({ profile });
  }

  if (pathname === '/api/auth/signup' && method === 'POST') {
    const fullName = String(body.fullName || 'Demo Employee').trim();
    const email = String(body.email || `user-${Date.now()}@assetflow.demo`).trim().toLowerCase();
    const existing = db.employees.find((e) => e.email.toLowerCase() === email);
    if (existing) {
      return jsonResponse({ error: 'An account with this email already exists.' }, 409);
    }
    const newEmp = {
      id: generateId(),
      full_name: fullName,
      email,
      role: 'Employee' as const,
      department_id: db.departments[0]?.id ?? null,
      status: 'Active' as const,
      created_at: new Date().toISOString(),
    };
    db.employees.push(newEmp);
    addActivity(db, 'employee.registered', 'employee', newEmp.id);
    saveDemoDb(db);
    return jsonResponse({
      profile: {
        id: newEmp.id,
        full_name: newEmp.full_name,
        role: newEmp.role,
        department_id: newEmp.department_id,
        status: newEmp.status,
      },
    }, 201);
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    return jsonResponse({ success: true });
  }

  if (pathname === '/api/auth/session' && method === 'GET') {
    const profile = useAuthStore.getState().profile;
    return jsonResponse({ profile: profile ?? null });
  }

  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    return jsonResponse({ success: true });
  }

  // --- DASHBOARD SUMMARY ---
  if (pathname === '/api/dashboard/summary' && method === 'GET') {
    const now = Date.now();
    const todayStr = new Date().toISOString().split('T')[0];
    const currentId = getCurrentActorId(db);

    const overdueReturns = db.allocations
      .filter((a) => a.status === 'Active' && a.expected_return_date && a.expected_return_date < todayStr)
      .map((a) => ({
        ...a,
        asset: db.assets.find((x) => x.id === a.asset_id) ?? null,
        employee: db.employees.find((x) => x.id === a.employee_id) ?? null,
      }));

    const activeBookings = db.bookings.filter(
      (b) => b.status === 'Confirmed' && new Date(b.ends_at).getTime() >= now - 86_400_000
    );

    const recentActivity = db.activity_log.slice(0, 8).map((act) => {
      const actor = db.employees.find((e) => e.id === act.actor_id);
      return {
        ...act,
        employee_profiles: actor ? { full_name: actor.full_name } : { full_name: 'Demo User' },
      };
    });

    const myAllocations = db.allocations
      .filter((a) => a.status === 'Active' && a.employee_id === currentId)
      .map((a) => ({
        ...a,
        asset: db.assets.find((x) => x.id === a.asset_id) ?? null,
      }));

    const myBookings = db.bookings
      .filter((b) => b.booked_by === currentId && b.status !== 'Cancelled')
      .map((b) => ({
        ...b,
        asset: db.assets.find((x) => x.id === b.resource_asset_id) ?? null,
      }));

    const myMaintenance = db.maintenance_requests
      .filter((m) => m.reported_by === currentId)
      .map((m) => ({
        ...m,
        asset: db.assets.find((x) => x.id === m.asset_id) ?? null,
      }));

    return jsonResponse({
      kpis: {
        assetsAvailable: db.assets.filter((a) => a.status === 'Available').length,
        assetsAllocated: db.assets.filter((a) => a.status === 'Allocated').length,
        assetsReserved: db.assets.filter((a) => a.status === 'Reserved').length,
        activeBookings: activeBookings.length,
        pendingTransfers: db.transfer_requests.filter((t) => t.status === 'Requested').length,
        overdueReturnsCount: overdueReturns.length,
      },
      overdueReturns,
      recentActivity,
      mine: {
        allocations: myAllocations,
        bookings: myBookings,
        maintenance: myMaintenance,
      },
    });
  }

  // --- DEPARTMENTS ---
  if (pathname === '/api/departments') {
    if (method === 'GET') {
      const data = db.departments.map((d) => {
        const head = db.employees.find((e) => e.id === d.head_employee_id) ?? null;
        return { ...d, head: head ? { full_name: head.full_name } : null };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      if (!can.manageOrgMasterData(currentProfile)) {
        return jsonResponse({ error: 'Only Admins can manage departments.' }, 403);
      }
      const newDept = {
        id: generateId(),
        name: String(body.name || '').trim(),
        head_employee_id: (body.headEmployeeId as string) || null,
        parent_department_id: (body.parentDeptId as string) || null,
        status: (body.status === 'Inactive' ? 'Inactive' : 'Active') as 'Active' | 'Inactive',
        created_at: new Date().toISOString(),
      };
      if (!newDept.name) return jsonResponse({ error: 'Department name is required.' }, 400);
      db.departments.push(newDept);
      addActivity(db, 'department.created', 'department', newDept.id);
      saveDemoDb(db);
      return jsonResponse({ data: newDept }, 201);
    }
  }

  const deptMatch = pathname.match(/^\/api\/departments\/([^/]+)$/);
  if (deptMatch) {
    const id = deptMatch[1];
    const idx = db.departments.findIndex((d) => d.id === id);
    if (idx === -1) return jsonResponse({ error: 'Department not found.' }, 404);
    if (method === 'PATCH') {
      db.departments[idx] = {
        ...db.departments[idx],
        name: body.name ? String(body.name) : db.departments[idx].name,
        status: (body.status as 'Active' | 'Inactive') || db.departments[idx].status,
      };
      saveDemoDb(db);
      return jsonResponse({ data: db.departments[idx] });
    }
    if (method === 'DELETE') {
      db.departments.splice(idx, 1);
      saveDemoDb(db);
      return jsonResponse({ success: true });
    }
  }

  // --- CATEGORIES ---
  if (pathname === '/api/categories') {
    if (method === 'GET') {
      return jsonResponse({ data: db.categories });
    }
    if (method === 'POST') {
      if (!can.manageOrgMasterData(currentProfile)) {
        return jsonResponse({ error: 'Only Admins can manage asset categories.' }, 403);
      }
      const code = String(body.code || '').trim().toUpperCase();
      if (db.categories.some((c) => c.code.toUpperCase() === code)) {
        return jsonResponse({ error: 'Category code already exists.' }, 409);
      }
      const newCat = {
        id: generateId(),
        name: String(body.name || '').trim(),
        code,
        description: String(body.description || '').trim(),
        status: (body.status === 'Inactive' ? 'Inactive' : 'Active') as 'Active' | 'Inactive',
        created_at: new Date().toISOString(),
      };
      db.categories.push(newCat);
      addActivity(db, 'category.created', 'asset_category', newCat.id);
      saveDemoDb(db);
      return jsonResponse({ data: newCat }, 201);
    }
  }

  // --- EMPLOYEES ---
  if (pathname === '/api/employees' && method === 'GET') {
    const data = db.employees.map((e) => {
      const dept = db.departments.find((d) => d.id === e.department_id) ?? null;
      return { ...e, department: dept ? { name: dept.name } : null };
    });
    return jsonResponse({ data });
  }

  const empMatch = pathname.match(/^\/api\/employees\/([^/]+)(\/promote)?$/);
  if (empMatch && (method === 'PATCH' || method === 'POST')) {
    if (!can.promoteEmployee(currentProfile)) {
      return jsonResponse({ error: 'Only Admins can update employee roles.' }, 403);
    }
    const id = empMatch[1];
    const emp = db.employees.find((e) => e.id === id);
    if (!emp) return jsonResponse({ error: 'Employee not found.' }, 404);
    if (body.role) {
      emp.role = body.role as typeof emp.role;
    }
    if ('departmentId' in body) {
      emp.department_id = body.departmentId ? String(body.departmentId) : null;
    }
    addActivity(db, 'employee.role_updated', 'employee', emp.id, { role: emp.role });
    saveDemoDb(db);
    return jsonResponse({ data: emp });
  }

  // --- ASSETS ---
  if (pathname === '/api/assets') {
    if (method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const category = url.searchParams.get('category') || '';
      const status = url.searchParams.get('status') || '';
      const department = url.searchParams.get('department') || '';
      const bookable = url.searchParams.get('bookable');

      let items = [...db.assets];
      if (q) {
        items = items.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.asset_tag.toLowerCase().includes(q) ||
            (a.location || '').toLowerCase().includes(q) ||
            (a.serial_number || '').toLowerCase().includes(q)
        );
      }
      if (category) {
        items = items.filter((a) => {
          const cat = db.categories.find((c) => c.id === a.category_id);
          return a.category_id === category || cat?.name === category || cat?.code === category;
        });
      }
      if (status) {
        items = items.filter((a) => a.status.toLowerCase() === status.toLowerCase());
      }
      if (department) {
        items = items.filter((a) => {
          const d = db.departments.find((x) => x.id === a.department_id);
          return a.department_id === department || d?.name === department;
        });
      }
      if (bookable === 'true') {
        items = items.filter((a) => a.is_bookable);
      }

      return jsonResponse({ data: items.map((a) => enrichAsset(db, a)) });
    }
    if (method === 'POST') {
      if (!can.registerOrEditAsset(currentProfile)) {
        return jsonResponse({ error: 'Only Admins and Asset Managers can register assets.' }, 403);
      }
      const categoryId = String(body.categoryId || db.categories[0]?.id || '');
      const newAsset: DemoAsset = {
        id: generateId(),
        asset_tag: generateAssetTag(db, categoryId),
        name: String(body.name || 'Untitled Asset').trim(),
        category_id: categoryId,
        department_id: body.departmentId ? String(body.departmentId) : null,
        serial_number: body.serialNumber ? String(body.serialNumber) : null,
        acquisition_date: body.acquisitionDate ? String(body.acquisitionDate) : null,
        acquisition_cost:
          typeof body.acquisitionCost === 'number'
            ? body.acquisitionCost
            : body.acquisitionCost
            ? Number(body.acquisitionCost)
            : null,
        condition: String(body.condition || 'Good'),
        location: body.location ? String(body.location) : null,
        is_bookable: Boolean(body.isBookable),
        status: 'Available',
        created_at: new Date().toISOString(),
      };
      db.assets.unshift(newAsset);
      addActivity(db, 'asset.registered', 'asset', newAsset.id, { tag: newAsset.asset_tag });
      saveDemoDb(db);
      return jsonResponse({ data: enrichAsset(db, newAsset) }, 201);
    }
  }

  const assetHistoryMatch = pathname.match(/^\/api\/assets\/([^/]+)\/history$/);
  if (assetHistoryMatch && method === 'GET') {
    const assetId = assetHistoryMatch[1];
    const allocations = db.allocations
      .filter((a) => a.asset_id === assetId)
      .map((a) => {
        const emp = db.employees.find((e) => e.id === a.employee_id);
        return { ...a, employee_profiles: emp ? { full_name: emp.full_name } : null };
      });
    const maintenance = db.maintenance_requests.filter((m) => m.asset_id === assetId);
    return jsonResponse({ allocations, maintenance });
  }

  const assetStatusMatch = pathname.match(/^\/api\/assets\/([^/]+)\/status$/);
  if (assetStatusMatch && (method === 'PATCH' || method === 'POST')) {
    if (!can.changeAssetStatus(currentProfile)) {
      return jsonResponse({ error: 'Only Admins and Asset Managers can change asset status.' }, 403);
    }
    const assetId = assetStatusMatch[1];
    const asset = db.assets.find((a) => a.id === assetId);
    if (!asset) return jsonResponse({ error: 'Asset not found.' }, 404);
    const nextStatus = String(body.status || '') as DemoAsset['status'];
    if (!nextStatus) return jsonResponse({ error: 'Status is required.' }, 400);
    asset.status = nextStatus;
    addActivity(db, 'asset.status_changed', 'asset', asset.id, { status: nextStatus });
    saveDemoDb(db);
    return jsonResponse({ data: enrichAsset(db, asset) });
  }

  const assetMatch = pathname.match(/^\/api\/assets\/([^/]+)$/);
  if (assetMatch) {
    const assetId = assetMatch[1];
    const asset = db.assets.find((a) => a.id === assetId);
    if (!asset) return jsonResponse({ error: 'Asset not found.' }, 404);
    if (method === 'GET') {
      return jsonResponse({ data: enrichAsset(db, asset) });
    }
    if (method === 'PATCH') {
      if (body.name !== undefined) asset.name = String(body.name);
      if (body.serialNumber !== undefined || body.serial_number !== undefined) {
        asset.serial_number = String(body.serialNumber ?? body.serial_number ?? '') || null;
      }
      if (body.location !== undefined) asset.location = String(body.location || '') || null;
      if (body.condition !== undefined) asset.condition = String(body.condition);
      if (body.isBookable !== undefined || body.is_bookable !== undefined) {
        asset.is_bookable = Boolean(body.isBookable ?? body.is_bookable);
      }
      addActivity(db, 'asset.updated', 'asset', asset.id);
      saveDemoDb(db);
      return jsonResponse({ data: enrichAsset(db, asset) });
    }
    if (method === 'DELETE') {
      db.assets = db.assets.filter((a) => a.id !== assetId);
      addActivity(db, 'asset.deleted', 'asset', assetId);
      saveDemoDb(db);
      return jsonResponse({ success: true });
    }
  }

  // --- ALLOCATIONS & TRANSFERS ---
  if (pathname === '/api/allocations/transfers') {
    if (method === 'GET') {
      const statusFilter = url.searchParams.get('status');
      let list = [...db.transfer_requests];
      if (statusFilter) list = list.filter((t) => t.status === statusFilter);
      const data = list.map((t) => {
        const asset = db.assets.find((a) => a.id === t.asset_id) ?? null;
        const fromEmp = db.employees.find((e) => e.id === t.from_employee_id) ?? null;
        const toEmp = db.employees.find((e) => e.id === t.to_employee_id) ?? null;
        return {
          ...t,
          asset: asset ? { name: asset.name, asset_tag: asset.asset_tag } : null,
          from_employee: fromEmp ? { full_name: fromEmp.full_name } : null,
          to_employee: toEmp ? { full_name: toEmp.full_name } : null,
        };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      const allocationId = String(body.allocationId || '');
      const allocation = db.allocations.find((a) => a.id === allocationId);
      if (!allocation) return jsonResponse({ error: 'Active allocation not found.' }, 404);
      const tr = {
        id: generateId(),
        allocation_id: allocation.id,
        asset_id: allocation.asset_id,
        from_employee_id: allocation.employee_id,
        to_employee_id: String(body.toEmployeeId || ''),
        reason: body.reason ? String(body.reason) : null,
        status: 'Requested' as const,
        approved_by: null,
        created_at: new Date().toISOString(),
      };
      db.transfer_requests.unshift(tr);
      addActivity(db, 'transfer.requested', 'transfer_request', tr.id);
      addNotification(db, 'transfer_approved', 'New transfer request submitted and pending approval.');
      saveDemoDb(db);
      return jsonResponse({ data: tr }, 201);
    }
  }

  const transferActionMatch = pathname.match(/^\/api\/allocations\/transfers\/([^/]+)\/(approve|reject)$/);
  if (transferActionMatch && (method === 'PATCH' || method === 'POST')) {
    if (!can.approveTransfer(currentProfile)) {
      return jsonResponse({ error: 'You do not have permission to approve or reject transfers.' }, 403);
    }
    const id = transferActionMatch[1];
    const action = transferActionMatch[2];
    const tr = db.transfer_requests.find((t) => t.id === id);
    if (!tr) return jsonResponse({ error: 'Transfer request not found.' }, 404);
    const decision = action === 'reject' || body.decision === 'Rejected' ? 'Rejected' : 'Approved';
    tr.status = decision;
    tr.approved_by = getCurrentActorId(db);

    if (decision === 'Approved') {
      const oldAlloc = db.allocations.find((a) => a.id === tr.allocation_id);
      if (oldAlloc) {
        oldAlloc.status = 'Returned';
        oldAlloc.returned_at = new Date().toISOString();
      }
      const targetEmp = db.employees.find((e) => e.id === tr.to_employee_id);
      db.allocations.unshift({
        id: generateId(),
        asset_id: tr.asset_id,
        employee_id: tr.to_employee_id,
        department_id: targetEmp?.department_id ?? null,
        allocated_at: new Date().toISOString(),
        returned_at: null,
        expected_return_date: null,
        status: 'Active',
        notes: 'Re-allocated via approved transfer request.',
      });
      addNotification(db, 'transfer_approved', `Transfer approved and asset reassigned to ${targetEmp?.full_name || 'employee'}.`);
    }

    addActivity(db, `transfer.${decision.toLowerCase()}`, 'transfer_request', tr.id);
    saveDemoDb(db);
    return jsonResponse({ success: true, data: tr });
  }

  const allocReturnMatch = pathname.match(/^\/api\/allocations\/([^/]+)\/return$/);
  if (allocReturnMatch && (method === 'PATCH' || method === 'POST')) {
    const allocId = allocReturnMatch[1];
    const alloc = db.allocations.find((a) => a.id === allocId);
    if (!alloc) return jsonResponse({ error: 'Allocation not found.' }, 404);
    alloc.status = 'Returned';
    alloc.returned_at = new Date().toISOString();
    const asset = db.assets.find((a) => a.id === alloc.asset_id);
    if (asset) asset.status = 'Available';
    addActivity(db, 'allocation.returned', 'allocation', alloc.id);
    saveDemoDb(db);
    return jsonResponse({ data: alloc });
  }

  if (pathname === '/api/allocations') {
    if (method === 'GET') {
      const assetId = url.searchParams.get('assetId');
      let list = [...db.allocations];
      if (assetId) list = list.filter((a) => a.asset_id === assetId);
      const data = list.map((a) => {
        const asset = db.assets.find((x) => x.id === a.asset_id) ?? null;
        const emp = db.employees.find((x) => x.id === a.employee_id) ?? null;
        const dept = db.departments.find((x) => x.id === a.department_id) ?? null;
        return {
          ...a,
          asset: asset ? { name: asset.name, asset_tag: asset.asset_tag } : null,
          employee: emp ? { full_name: emp.full_name } : null,
          department: dept ? { name: dept.name } : null,
        };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      if (!can.allocateAsset(currentProfile)) {
        return jsonResponse({ error: 'Only Admins and Asset Managers can allocate assets.' }, 403);
      }
      const assetId = String(body.assetId || '');
      const asset = db.assets.find((a) => a.id === assetId);
      if (!asset) return jsonResponse({ error: 'Asset not found.' }, 404);
      const activeExisting = db.allocations.find(
        (a) => a.asset_id === assetId && a.status === 'Active'
      );
      if (activeExisting) {
        const holder = db.employees.find((e) => e.id === activeExisting.employee_id);
        return jsonResponse(
          {
            error: `Asset is currently held by ${holder?.full_name || 'another user'}. Submit a Transfer Request instead.`,
            currentAllocation: activeExisting,
          },
          409
        );
      }
      const alloc = {
        id: generateId(),
        asset_id: assetId,
        employee_id: body.employeeId ? String(body.employeeId) : null,
        department_id: body.departmentId ? String(body.departmentId) : null,
        allocated_at: new Date().toISOString(),
        returned_at: null,
        expected_return_date: body.expectedReturnDate ? String(body.expectedReturnDate) : null,
        status: 'Active' as const,
        notes: body.notes ? String(body.notes) : null,
      };
      db.allocations.unshift(alloc);
      asset.status = 'Allocated';
      addActivity(db, 'allocation.created', 'allocation', alloc.id);
      addNotification(db, 'asset_assigned', `${asset.name} (${asset.asset_tag}) has been allocated.`);
      saveDemoDb(db);
      return jsonResponse({ data: alloc }, 201);
    }
  }

  // --- BOOKINGS ---
  const bookingActionMatch = pathname.match(/^\/api\/bookings\/([^/]+)\/(cancel|reschedule)$/);
  if (bookingActionMatch && (method === 'PATCH' || method === 'POST')) {
    const id = bookingActionMatch[1];
    const action = bookingActionMatch[2];
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) return jsonResponse({ error: 'Booking not found.' }, 404);

    if (action === 'cancel') {
      booking.status = 'Cancelled';
      addActivity(db, 'booking.cancelled', 'booking', booking.id);
      addNotification(db, 'booking_cancelled', 'A resource booking was cancelled.');
      saveDemoDb(db);
      return jsonResponse({ data: booking });
    }

    const startsAt = new Date(String(body.startsAt || booking.starts_at)).getTime();
    const endsAt = new Date(String(body.endsAt || booking.ends_at)).getTime();
    if (endsAt <= startsAt) {
      return jsonResponse({ error: 'End time must be after start time.' }, 400);
    }
    const overlap = db.bookings.find(
      (b) =>
        b.id !== id &&
        b.resource_asset_id === booking.resource_asset_id &&
        b.status === 'Confirmed' &&
        startsAt < new Date(b.ends_at).getTime() &&
        endsAt > new Date(b.starts_at).getTime()
    );
    if (overlap) {
      return jsonResponse({ error: 'Booking conflict: overlaps with an existing reservation.' }, 409);
    }
    booking.starts_at = new Date(startsAt).toISOString();
    booking.ends_at = new Date(endsAt).toISOString();
    addActivity(db, 'booking.rescheduled', 'booking', booking.id);
    saveDemoDb(db);
    return jsonResponse({ data: booking });
  }

  if (pathname === '/api/bookings') {
    if (method === 'GET') {
      const resourceAssetId = url.searchParams.get('resourceAssetId');
      let list = [...db.bookings];
      if (resourceAssetId) list = list.filter((b) => b.resource_asset_id === resourceAssetId);
      const data = list.map((b) => {
        const emp = db.employees.find((e) => e.id === b.booked_by) ?? null;
        return { ...b, employee: emp ? { full_name: emp.full_name } : null };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      const resourceAssetId = String(body.resourceAssetId || '');
      const startsAt = new Date(String(body.startsAt || ''));
      const endsAt = new Date(String(body.endsAt || ''));
      if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
        return jsonResponse({ error: 'End time must be after start time.' }, 400);
      }

      // Authoritative overlap validation (touching boundaries are allowed)
      const overlap = db.bookings.find(
        (b) =>
          b.resource_asset_id === resourceAssetId &&
          b.status === 'Confirmed' &&
          startsAt.getTime() < new Date(b.ends_at).getTime() &&
          endsAt.getTime() > new Date(b.starts_at).getTime()
      );
      if (overlap) {
        return jsonResponse(
          { error: 'This resource is already booked during the selected time range.' },
          409
        );
      }

      const booking = {
        id: generateId(),
        resource_asset_id: resourceAssetId,
        booked_by: getCurrentActorId(db),
        booked_for_department_id: body.bookedForDepartmentId ? String(body.bookedForDepartmentId) : null,
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        status: 'Confirmed' as const,
        created_at: new Date().toISOString(),
      };
      db.bookings.unshift(booking);
      const asset = db.assets.find((a) => a.id === resourceAssetId);
      addActivity(db, 'booking.created', 'booking', booking.id);
      addNotification(db, 'booking_confirmed', `Confirmed booking for ${asset?.name || 'resource'}.`);
      saveDemoDb(db);
      return jsonResponse({ data: booking }, 201);
    }
  }

  // --- MAINTENANCE ---
  const maintActionMatch = pathname.match(/^\/api\/maintenance\/([^/]+)\/(approve|assign|start|resolve)$/);
  if (maintActionMatch && (method === 'POST' || method === 'PATCH')) {
    const id = maintActionMatch[1];
    const action = maintActionMatch[2];
    const req = db.maintenance_requests.find((m) => m.id === id);
    if (!req) return jsonResponse({ error: 'Maintenance request not found.' }, 404);
    const asset = db.assets.find((a) => a.id === req.asset_id);

    if (action === 'approve') {
      if (!can.approveMaintenance(currentProfile)) {
        return jsonResponse({ error: 'Only Admins and Asset Managers can approve maintenance requests.' }, 403);
      }
      const decision = body.decision === 'Rejected' ? 'Rejected' : 'Approved';
      req.status = decision;
      if (decision === 'Approved' && asset) {
        asset.status = 'Under Maintenance';
      }
      addActivity(db, `maintenance.${decision.toLowerCase()}`, 'maintenance_request', req.id);
      addNotification(
        db,
        decision === 'Approved' ? 'maintenance_approved' : 'maintenance_rejected',
        `Maintenance request for ${asset?.name || 'asset'} was ${decision.toLowerCase()}.`
      );
    } else if (action === 'assign' || action === 'start') {
      if (body.technicianName) req.technician_name = String(body.technicianName);
      req.status = 'In Progress';
      if (asset) asset.status = 'Under Maintenance';
      addActivity(db, 'maintenance.assigned', 'maintenance_request', req.id);
    } else if (action === 'resolve') {
      req.status = 'Resolved';
      req.resolution_notes = body.notes ? String(body.notes) : 'Resolved in demo mode.';
      if (asset && asset.status === 'Under Maintenance') {
        asset.status = 'Available';
      }
      addActivity(db, 'maintenance.resolved', 'maintenance_request', req.id);
    }
    req.updated_at = new Date().toISOString();
    saveDemoDb(db);
    return jsonResponse({ data: req });
  }

  if (pathname === '/api/maintenance') {
    if (method === 'GET') {
      const data = db.maintenance_requests.map((m) => {
        const asset = db.assets.find((a) => a.id === m.asset_id) ?? null;
        const reporter = db.employees.find((e) => e.id === m.reported_by) ?? null;
        return {
          ...m,
          asset: asset ? { name: asset.name, asset_tag: asset.asset_tag } : null,
          reporter: reporter ? { full_name: reporter.full_name } : null,
        };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      const now = new Date().toISOString();
      const newReq = {
        id: generateId(),
        asset_id: String(body.assetId || ''),
        reported_by: getCurrentActorId(db),
        issue_description: String(body.issueDescription || '').trim(),
        priority: (body.priority || 'Medium') as 'Low' | 'Medium' | 'High' | 'Critical',
        status: 'Pending' as const,
        technician_name: null,
        resolution_notes: null,
        created_at: now,
        updated_at: now,
      };
      db.maintenance_requests.unshift(newReq);
      addActivity(db, 'maintenance.created', 'maintenance_request', newReq.id);
      saveDemoDb(db);
      return jsonResponse({ data: newReq }, 201);
    }
  }

  // --- AUDITS ---
  const auditActionMatch = pathname.match(/^\/api\/audits\/([^/]+)\/(verify|close)$/);
  if (auditActionMatch && (method === 'POST' || method === 'PATCH')) {
    const cycleId = auditActionMatch[1];
    const action = auditActionMatch[2];
    const cycle = db.audit_cycles.find((c) => c.id === cycleId);
    if (!cycle) return jsonResponse({ error: 'Audit cycle not found.' }, 404);
    if (cycle.status === 'Closed') {
      return jsonResponse({ error: 'This audit cycle is closed and locked.' }, 409);
    }

    if (action === 'verify') {
      const assetId = String(body.assetId || '');
      const verificationRaw = String(body.verification || body.status || 'Verified');
      const normalized = (verificationRaw.charAt(0).toUpperCase() + verificationRaw.slice(1).toLowerCase()) as
        | 'Verified'
        | 'Missing'
        | 'Damaged'
        | 'Pending';
      let item = db.audit_items.find((i) => i.cycle_id === cycleId && i.asset_id === assetId);
      if (!item) {
        item = {
          id: generateId(),
          cycle_id: cycleId,
          asset_id: assetId,
          verification: normalized,
          notes: body.notes ? String(body.notes) : null,
          verified_at: new Date().toISOString(),
        };
        db.audit_items.push(item);
      } else {
        item.verification = normalized;
        item.notes = body.notes ? String(body.notes) : item.notes;
        item.verified_at = new Date().toISOString();
      }
      addActivity(db, 'audit.item_verified', 'audit_item', item.id);
      saveDemoDb(db);
      return jsonResponse({ data: item });
    }

    if (action === 'close') {
      cycle.status = 'Closed';
      const missingItems = db.audit_items.filter(
        (i) => i.cycle_id === cycleId && i.verification === 'Missing'
      );
      missingItems.forEach((mi) => {
        const asset = db.assets.find((a) => a.id === mi.asset_id);
        if (asset) asset.status = 'Lost';
      });
      addActivity(db, 'audit.completed', 'audit_cycle', cycle.id);
      if (missingItems.length > 0) {
        addNotification(
          db,
          'audit_discrepancy',
          `${missingItems.length} asset(s) marked Lost after closing "${cycle.name}".`
        );
      }
      saveDemoDb(db);
      return jsonResponse({ data: cycle });
    }
  }

  const auditMatch = pathname.match(/^\/api\/audits\/([^/]+)$/);
  if (auditMatch && method === 'GET') {
    const cycleId = auditMatch[1];
    const cycle = db.audit_cycles.find((c) => c.id === cycleId);
    if (!cycle) return jsonResponse({ error: 'Audit cycle not found.' }, 404);
    const dept = db.departments.find((d) => d.id === cycle.department_id) ?? null;
    const items = db.audit_items
      .filter((i) => i.cycle_id === cycleId)
      .map((i) => {
        const asset = db.assets.find((a) => a.id === i.asset_id) ?? null;
        return {
          ...i,
          assets: asset ? { name: asset.name, asset_tag: asset.asset_tag } : null,
        };
      });
    const discrepancyCount = items.filter(
      (i) => i.verification === 'Missing' || i.verification === 'Damaged'
    ).length;
    return jsonResponse({
      cycle: { ...cycle, department: dept ? { name: dept.name } : null },
      items,
      discrepancyCount,
    });
  }

  if (pathname === '/api/audits') {
    if (method === 'GET') {
      const data = db.audit_cycles.map((c) => {
        const dept = db.departments.find((d) => d.id === c.department_id) ?? null;
        return { ...c, department: dept ? { name: dept.name } : null };
      });
      return jsonResponse({ data });
    }
    if (method === 'POST') {
      if (!can.manageAuditCycles(currentProfile)) {
        return jsonResponse({ error: 'Only Admins and Asset Managers can create audit cycles.' }, 403);
      }
      const departmentId = body.departmentId ? String(body.departmentId) : null;
      const newCycle = {
        id: generateId(),
        name: String(body.name || 'New Audit Cycle').trim(),
        department_id: departmentId,
        scope_location: body.scopeLocation ? String(body.scopeLocation) : null,
        start_date: String(body.startDate || new Date().toISOString().split('T')[0]),
        end_date: String(body.endDate || new Date().toISOString().split('T')[0]),
        status: 'Open' as const,
        assigned_auditors: Array.isArray(body.assignedAuditorIds)
          ? (body.assignedAuditorIds as string[])
          : [],
        created_at: new Date().toISOString(),
      };
      db.audit_cycles.unshift(newCycle);
      const scopedAssets = departmentId
        ? db.assets.filter((a) => a.department_id === departmentId)
        : db.assets.slice(0, 5);
      scopedAssets.forEach((a) => {
        db.audit_items.push({
          id: generateId(),
          cycle_id: newCycle.id,
          asset_id: a.id,
          verification: 'Pending',
          notes: null,
          verified_at: null,
        });
      });
      addActivity(db, 'audit.created', 'audit_cycle', newCycle.id);
      saveDemoDb(db);
      return jsonResponse({ data: newCycle }, 201);
    }
  }

  // --- NOTIFICATIONS & ACTIVITY LOG ---
  const notifReadMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notifReadMatch && (method === 'PATCH' || method === 'POST')) {
    const id = notifReadMatch[1];
    const notif = db.notifications.find((n) => n.id === id);
    if (!notif) return jsonResponse({ error: 'Notification not found.' }, 404);
    notif.is_read = true;
    saveDemoDb(db);
    return jsonResponse({ data: notif });
  }

  if (pathname === '/api/notifications' && method === 'GET') {
    const unreadOnly = url.searchParams.get('unreadOnly') === 'true';
    const data = unreadOnly
      ? db.notifications.filter((n) => !n.is_read)
      : db.notifications;
    return jsonResponse({ data });
  }

  if (pathname === '/api/activity-log' && method === 'GET') {
    const pageSize = Number(url.searchParams.get('pageSize') || '20');
    const data = db.activity_log.slice(0, pageSize).map((act) => {
      const actor = db.employees.find((e) => e.id === act.actor_id);
      return {
        ...act,
        employee_profiles: actor ? { full_name: actor.full_name } : { full_name: 'Demo User' },
      };
    });
    return jsonResponse({ data });
  }

  // --- REPORTS ---
  if (pathname === '/api/reports' && method === 'GET') {
    const type = url.searchParams.get('type');
    if (type === 'assets') {
      return jsonResponse({ data: db.assets.map((a) => enrichAsset(db, a)) });
    }
    if (type === 'allocations') {
      const data = db.allocations.map((a) => {
        const asset = db.assets.find((x) => x.id === a.asset_id) ?? null;
        const emp = db.employees.find((x) => x.id === a.employee_id) ?? null;
        const dept = db.departments.find((x) => x.id === a.department_id) ?? null;
        return {
          ...a,
          asset: asset ? { name: asset.name, asset_tag: asset.asset_tag } : null,
          employee: emp ? { full_name: emp.full_name } : null,
          department: dept ? { name: dept.name } : null,
        };
      });
      return jsonResponse({ data });
    }
    return jsonResponse({
      data: {
        totalAssets: db.assets.length,
        activeAllocations: db.allocations.filter((a) => a.status === 'Active').length,
        pendingMaintenance: db.maintenance_requests.filter((m) => m.status === 'Pending').length,
        activeAudits: db.audit_cycles.filter((c) => c.status === 'Open').length,
      },
    });
  }

  return jsonResponse({ error: `Mock endpoint not implemented: ${method} ${pathname}` }, 404);
}
