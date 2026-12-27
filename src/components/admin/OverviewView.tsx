import { ArrowRight, Calendar, Inbox, FolderKanban } from 'lucide-react';
import { formatCurrency } from '../../lib/validation';
import {
  INQUIRY_STATUS_LABELS,
  InquiryRecord,
  PROJECT_STATUSES,
  ProjectRecord,
} from '../../types/admin';

interface OverviewViewProps {
  inquiries: InquiryRecord[];
  projects: ProjectRecord[];
  onNavigateTab: (tab: 'inquiries' | 'projects') => void;
  onSelectInquiry: (inquiry: InquiryRecord) => void;
  onSelectProject: (project: ProjectRecord) => void;
  onCreateProject: () => void;
}

export function OverviewView({
  inquiries,
  projects,
  onNavigateTab,
  onSelectInquiry,
  onSelectProject,
  onCreateProject,
}: OverviewViewProps) {
  const totalInquiries = inquiries.length;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;
  const pendingProjects = projects.filter((p) => p.status === 'Pending' || p.status === 'New').length;
  const activeProjects = projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'Review'
  ).length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const totalRevenue = projects.reduce(
    (sum, p) => sum + (Number.isFinite(p.amountPaid) ? p.amountPaid : 0),
    0
  );

  const metrics = [
    { label: 'Total Inquiries', value: String(totalInquiries), sub: 'All-time submissions' },
    { label: 'New Inquiries', value: String(newInquiries), sub: 'Awaiting review' },
    { label: 'Pending Projects', value: String(pendingProjects), sub: 'New or queued' },
    { label: 'Active Projects', value: String(activeProjects), sub: 'In Progress / Review' },
    { label: 'Completed Projects', value: String(completedProjects), sub: 'Delivered work' },
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      sub: 'Manually recorded payments',
      accent: true,
    },
  ];

  const upcomingDeadlines = projects
    .filter((p) => p.status !== 'Completed' && Boolean(p.deadline))
    .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))
    .slice(0, 5);

  const recentInquiries = inquiries.slice(0, 5);
  const maxStatusCount = Math.max(
    1,
    ...PROJECT_STATUSES.map((st) => projects.filter((p) => p.status === st).length)
  );

  return (
    <div className="space-y-8 aura-fade-in">
      {/* Live KPI Grid — Zero Fake Data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className={`p-6 border ${
              metric.accent
                ? 'bg-[#2D144B] text-white border-[#2D144B]'
                : 'bg-white text-[#1C0D2E] border-[#E4D9F2]'
            }`}
          >
            <p
              className={`text-xs font-medium ${
                metric.accent ? 'text-[#E9E0F5]' : 'text-[#68587A]'
              }`}
            >
              {metric.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight font-sans tabular-nums">
              {metric.value}
            </p>
            <p
              className={`mt-1.5 text-[11px] ${
                metric.accent ? 'text-[#E9E0F5]/75' : 'text-[#68587A]'
              }`}
            >
              {metric.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Pipeline Distribution + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E4D9F2] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-2xl text-[#2D144B]">Project Pipeline</h3>
              <p className="text-xs text-[#68587A]">Live count by workflow status</p>
            </div>
            <button
              type="button"
              onClick={onCreateProject}
              className="px-4 py-2 rounded-full bg-[#E9E0F5] text-[#2D144B] text-xs font-medium hover:bg-[#DCCFED] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              New Project
            </button>
          </div>

          <div className="space-y-4 pt-2">
            {PROJECT_STATUSES.map((status) => {
              const count = projects.filter((p) => p.status === status).length;
              const pct = Math.round((count / maxStatusCount) * 100);
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#3D2E4F]">{status}</span>
                    <span className="font-mono text-[#68587A] tabular-nums">{count}</span>
                  </div>
                  <div className="h-2 w-full bg-[#F5F0FA] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${count > 0 ? Math.max(8, pct) : 0}%`,
                        backgroundColor:
                          status === 'Completed'
                            ? '#16A34A'
                            : status === 'In Progress' || status === 'Review'
                            ? '#4F39B8'
                            : '#9D86C4',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E4D9F2] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-2xl text-[#2D144B]">Upcoming Deadlines</h3>
              <p className="text-xs text-[#68587A]">Open projects with due dates</p>
            </div>
            <Calendar className="w-4 h-4 text-[#68587A]" />
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-[#F2ECF8]">
              <p className="text-xs text-[#68587A]">
                No upcoming project deadlines yet. Set a due date on any active project to track it
                here.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('projects')}
                className="text-xs font-medium text-[#2D144B] underline underline-offset-4 cursor-pointer"
              >
                Open Projects
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#F2ECF8] border-t border-[#F2ECF8]">
              {upcomingDeadlines.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#FCFAFE] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#2D144B] truncate">{proj.title}</p>
                    <p className="text-[11px] text-[#68587A] truncate">
                      {proj.customerName} · {proj.status}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#4F39B8] shrink-0 tabular-nums">
                    {proj.deadline}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="bg-white border border-[#E4D9F2]">
        <div className="px-6 py-5 border-b border-[#F2ECF8] flex items-center justify-between gap-4">
          <div>
            <h3 className="font-editorial text-2xl text-[#2D144B]">Recent Inquiries</h3>
            <p className="text-xs text-[#68587A]">Latest submissions from the live website</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('inquiries')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D144B] hover:text-[#4F39B8] cursor-pointer whitespace-nowrap shrink-0"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentInquiries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Inbox className="w-6 h-6 text-[#9D86C4] mx-auto" />
            <p className="text-sm font-medium text-[#2D144B]">No inquiries received yet</p>
            <p className="text-xs text-[#68587A] max-w-sm mx-auto">
              Real submissions sent through the AURA DIGITAL contact form will appear here
              automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FCFAFE] text-[#68587A] border-b border-[#F2ECF8]">
                <tr>
                  <th className="py-3 px-6 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Service</th>
                  <th className="py-3 px-4 font-medium">Budget</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECF8]">
                {recentInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    onClick={() => onSelectInquiry(inq)}
                    className="hover:bg-[#F9F6FD] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-6">
                      <p className="font-medium text-[#2D144B]">{inq.name}</p>
                      <p className="text-[11px] text-[#68587A]">{inq.brandName || inq.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[#3D2E4F]">{inq.service}</td>
                    <td className="py-3 px-4 text-[#3D2E4F] tabular-nums">{inq.budget}</td>
                    <td className="py-3 px-4 text-[#2D144B] font-medium">
                      {INQUIRY_STATUS_LABELS[inq.status]}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-[11px] text-[#68587A] tabular-nums whitespace-nowrap">
                      {inq.createdAt?.toDate
                        ? inq.createdAt.toDate().toLocaleDateString(undefined, {
                            dateStyle: 'medium',
                          })
                        : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {projects.length === 0 && inquiries.length === 0 && (
        <div className="bg-[#F5F0FA] border border-[#DCCFED] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FolderKanban className="w-5 h-5 text-[#2D144B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#2D144B]">Clean studio workspace ready</p>
              <p className="text-xs text-[#68587A] mt-0.5">
                Every statistic starts accurately at zero. Submit a test inquiry on the live site
                or create your first project manually.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCreateProject}
            className="px-5 py-2.5 rounded-full bg-[#2D144B] text-white text-xs font-medium hover:bg-[#4B2378] transition-colors cursor-pointer"
          >
            Create First Project
          </button>
        </div>
      )}
    </div>
  );
}
