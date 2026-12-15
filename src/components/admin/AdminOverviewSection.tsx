import React from 'react';
import { Download } from 'lucide-react';
import type {
  ActivityLog,
  BookingRecord,
  CrmCustomer,
  EnquiryLead,
  InsuranceClaimRecord,
  UserProfile,
} from '../../types';

interface AdminOverviewProps {
  bookings: BookingRecord[];
  claims: InsuranceClaimRecord[];
  enquiries: EnquiryLead[];
  crmCustomers: CrmCustomer[];
  registeredUsers: UserProfile[];
  activityLogs: ActivityLog[];
}

export function AdminOverviewSection({
  bookings,
  claims,
  enquiries,
  crmCustomers,
  registeredUsers,
  activityLogs,
}: AdminOverviewProps) {
  const uniqueEmails = new Set([
    ...crmCustomers.map((c) => c.email.toLowerCase()),
    ...registeredUsers.map((u) => u.email.toLowerCase()),
  ]);

  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const pendingAppointments = bookings.filter((b) =>
    ['Pending', 'Cancellation Requested'].includes(b.status)
  ).length;
  const completedJobs = bookings.filter((b) => b.status === 'Completed').length;
  const activeClaims = claims.filter((c) => !['Completed', 'Delivered'].includes(c.status)).length;

  const monthlyRevenue = bookings
    .filter((b) => b.status === 'Completed' && typeof b.quotedAmount === 'number')
    .reduce((acc, b) => acc + (b.quotedAmount || 0), 0) +
    claims
      .filter((c) => ['Completed', 'Delivered', 'Approved'].includes(c.status) && typeof c.estimatedAmount === 'number')
      .reduce((acc, c) => acc + (c.estimatedAmount || 0), 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-garamond text-3xl text-white">Executive CRM Overview</h2>
        <p className="text-xs text-[#C8D0DA] mt-1">
          Live operational summary across bookings, customers, enquiries, and insurance claims.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: uniqueEmails.size },
          { label: 'Total Bookings', value: bookings.length },
          { label: 'New Enquiries', value: newEnquiries },
          { label: 'Pending Appointments', value: pendingAppointments },
          { label: 'Completed Jobs', value: completedJobs },
          { label: 'Active Insurance Claims', value: activeClaims },
          { label: 'Recorded Revenue', value: monthlyRevenue.toLocaleString(), prefix: '$' },
          { label: 'Recent Activities', value: activityLogs.length },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#06152B] border border-[#123B72] p-5 space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C8D0DA]/80">{kpi.label}</p>
            <p className="font-garamond text-3xl text-white tabular-nums">
              {kpi.prefix || ''}
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
        <h3 className="font-garamond text-2xl text-white">Recent Activity</h3>
        {activityLogs.length === 0 ? (
          <p className="text-sm text-[#C8D0DA]/75">
            Administrative updates to bookings, claims, and CMS records will appear here.
          </p>
        ) : (
          <div className="divide-y divide-[#123B72]/60">
            {activityLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="text-white">{log.action}</p>
                  <p className="text-xs text-[#C8D0DA]/70">
                    {log.entityType} · {log.entityId}
                  </p>
                </div>
                <span className="text-xs text-[#C8D0DA]">{log.actorEmail}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface AdminReportsProps {
  bookings: BookingRecord[];
  claims: InsuranceClaimRecord[];
  crmCustomers: CrmCustomer[];
  registeredUsers: UserProfile[];
  enquiries: EnquiryLead[];
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminReportsSection({
  bookings,
  claims,
  crmCustomers,
  registeredUsers,
  enquiries,
}: AdminReportsProps) {
  // Service popularity breakdown
  const serviceCounts: Record<string, number> = {};
  for (const b of bookings) {
    serviceCounts[b.serviceTitle] = (serviceCounts[b.serviceTitle] || 0) + 1;
  }
  const popularity = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]);

  const totalBookingValue = bookings.reduce((sum, b) => sum + (b.quotedAmount || 0), 0);
  const totalClaimValue = claims.reduce((sum, c) => sum + (c.estimatedAmount || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-garamond text-3xl text-white">Reports &amp; Analytics</h2>
          <p className="text-xs text-[#C8D0DA] mt-1">
            Export real-time CSV operational datasets and review service demand.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'dangiz-bookings-report.csv',
                ['Booking Code', 'Customer', 'Email', 'Phone', 'Service', 'Vehicle', 'Date', 'Time', 'Status', 'Technician', 'Quoted Amount'],
                bookings.map((b) => [
                  b.bookingCode,
                  b.customerName,
                  b.customerEmail,
                  b.customerPhone,
                  b.serviceTitle,
                  `${b.vehicleBrand} ${b.vehicleModel} (${b.registrationNumber})`,
                  b.appointmentDate,
                  b.appointmentTime,
                  b.status,
                  b.assignedTechnician || '',
                  b.quotedAmount ?? '',
                ])
              )
            }
            className="inline-flex items-center gap-2 bg-[#D71920] hover:bg-[#b5141a] text-white text-xs font-semibold uppercase tracking-[0.14em] px-4 py-2.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Bookings CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'dangiz-claims-report.csv',
                ['Claim Code', 'Customer', 'Email', 'Vehicle', 'Registration', 'Insurer', 'Policy Ref', 'Incident Date', 'Status', 'Estimate'],
                claims.map((c) => [
                  c.claimCode,
                  c.customerName,
                  c.email,
                  c.vehicleMakeModel,
                  c.registrationNumber,
                  c.insuranceCompany,
                  c.policyReference,
                  c.incidentDate,
                  c.status,
                  c.estimatedAmount ?? '',
                ])
              )
            }
            className="inline-flex items-center gap-2 border border-[#123B72] hover:border-white bg-[#06152B] text-white text-xs uppercase tracking-[0.14em] px-4 py-2.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Claims CSV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'dangiz-customers-report.csv',
                ['Name', 'Email', 'Phone', 'Source'],
                [
                  ...registeredUsers.map((u) => [u.displayName, u.email, u.phone || '', 'Portal User']),
                  ...crmCustomers.map((c) => [c.fullName, c.email, c.phone || '', 'CRM Directory']),
                ]
              )
            }
            className="inline-flex items-center gap-2 border border-[#123B72] hover:border-white bg-[#06152B] text-white text-xs uppercase tracking-[0.14em] px-4 py-2.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Customers CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
          <h3 className="font-garamond text-2xl text-white">Service Popularity</h3>
          {popularity.length === 0 ? (
            <p className="text-sm text-[#C8D0DA]/75">No booking volume recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {popularity.map(([serviceName, count]) => (
                <div key={serviceName} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-white">{serviceName}</span>
                    <span className="tabular-nums text-[#C8D0DA]">{count} bookings</span>
                  </div>
                  <div className="w-full h-2 bg-[#071D3B]">
                    <div
                      className="h-full bg-[#D71920]"
                      style={{ width: `${Math.min(100, (count / Math.max(1, bookings.length)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#06152B] border border-[#123B72] p-6 space-y-4">
          <h3 className="font-garamond text-2xl text-white">Revenue &amp; Funnel Summary</h3>
          <div className="divide-y divide-[#123B72]/60 text-sm">
            <div className="py-3 flex justify-between">
              <span className="text-[#C8D0DA]">Quoted Booking Value</span>
              <span className="font-mono-data text-white tabular-nums">
                ${totalBookingValue.toLocaleString()}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-[#C8D0DA]">Estimated Claim Repairs</span>
              <span className="font-mono-data text-white tabular-nums">
                ${totalClaimValue.toLocaleString()}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-[#C8D0DA]">Converted Enquiries</span>
              <span className="font-mono-data text-white tabular-nums">
                {enquiries.filter((e) => e.status === 'Converted').length} / {enquiries.length}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-[#C8D0DA]">Portal Registered Clients</span>
              <span className="font-mono-data text-white tabular-nums">
                {registeredUsers.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
