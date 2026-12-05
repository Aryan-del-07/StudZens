import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck, Building2, Users, BookOpen,
  Plus, Trash2, Search, RefreshCw, X,
  TrendingUp, MessageSquare, Bookmark
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

// ─── types ───────────────────────────────────────────────────────────────────
interface PlatformStats {
  total_users: number; students: number; admins: number;
  total_colleges: number; tier_counts: Record<string, number>;
  total_reviews: number; total_bookmarks: number; total_exams: number;
}
interface College { id: string; name: string; city: string; state: string; tier: string; nirf_rank: number | null; avg_package_lpa: number | null; annual_fee_lpa: number | null; ownership: string; }

// ─── Add College form defaults ───────────────────────────────────────────────
const BLANK_FORM = { name: '', short_name: '', city: '', state: '', tier: 'TIER_1', ownership: 'GOVERNMENT', nirf_rank: '', avg_package_lpa: '', annual_fee_lpa: '', established_year: '', website: '' };

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');

  // Add modal
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAdminData = useCallback(async () => {
    const [statsResult, collegeResult] = await Promise.all([
      api.admin.stats(),
      api.colleges.list({ page_size: '500' }),
    ]);
    return { statsResult, collegesResult: collegeResult.results };
  }, []);

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchAdminData();
      setStats(data.statsResult);
      setColleges(data.collegesResult);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchAdminData()
      .then(data => {
        if (!active) return;
        setStats(data.statsResult);
        setColleges(data.collegesResult);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load admin data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchAdminData]);

  const filtered = colleges.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.city?.toLowerCase().includes(search.toLowerCase()) ||
    c.state?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Add College ────────────────────────────────────────────────────────────
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setFormError('');
    try {
      const payload = {
        ...form,
        nirf_rank: form.nirf_rank ? Number(form.nirf_rank) : null,
        avg_package_lpa: form.avg_package_lpa ? Number(form.avg_package_lpa) : null,
        annual_fee_lpa: form.annual_fee_lpa ? Number(form.annual_fee_lpa) : null,
        established_year: form.established_year ? Number(form.established_year) : null,
      };
      await api.colleges.create(payload);
      setShowAdd(false); setForm(BLANK_FORM);
      load();
    } catch (err: any) {
      setFormError(err.message || 'Failed to add college.');
    } finally { setSaving(false); }
  };

  // ── Delete College ─────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.colleges.delete(deleteId);
      setColleges(prev => prev.filter(c => c.id !== deleteId));
      if (stats) setStats({ ...stats, total_colleges: stats.total_colleges - 1 });
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    } finally { setDeleting(false); setDeleteId(null); }
  };

  const tierColor: Record<string, string> = {
    TIER_1: 'bg-blue-100 text-blue-800',
    TIER_2: 'bg-purple-100 text-purple-800',
    TIER_3: 'bg-gray-100 text-gray-600',
    'Tier 1': 'bg-blue-100 text-blue-800',
    'Tier 2': 'bg-purple-100 text-purple-800',
    'Tier 3': 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] font-sans">
      {/* ── Top Bar ── */}
      <div className="bg-white border-b border-[#E3E8EF] px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#0A2540] leading-tight">Studzens Admin</h1>
            <p className="text-xs text-[#697386]">{user?.email}</p>
          </div>
          <span className="ml-2 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-2 rounded-lg hover:bg-slate-100 text-[#697386] transition-colors" title="Refresh">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={logout} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">Logout</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'Total Users', value: stats?.total_users ?? '—', icon: <Users size={18} />, color: 'bg-indigo-50 text-indigo-600' },
            { label: 'Students', value: stats?.students ?? '—', icon: <Users size={18} />, color: 'bg-blue-50 text-blue-600' },
            { label: 'Admins', value: stats?.admins ?? '—', icon: <ShieldCheck size={18} />, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Colleges', value: stats?.total_colleges ?? '—', icon: <Building2 size={18} />, color: 'bg-orange-50 text-orange-600' },
            { label: 'Reviews', value: stats?.total_reviews ?? '—', icon: <MessageSquare size={18} />, color: 'bg-pink-50 text-pink-600' },
            { label: 'Bookmarks', value: stats?.total_bookmarks ?? '—', icon: <Bookmark size={18} />, color: 'bg-purple-50 text-purple-600' },
            { label: 'Exams', value: stats?.total_exams ?? '—', icon: <BookOpen size={18} />, color: 'bg-amber-50 text-amber-600' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-[#E3E8EF] p-4 flex flex-col gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
              <div className="text-2xl font-black text-[#0A2540]">{s.value}</div>
              <div className="text-xs text-[#697386] font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Tier Breakdown ── */}
        {stats?.tier_counts && (
          <div className="bg-white rounded-xl border border-[#E3E8EF] p-5 flex flex-wrap gap-6 items-center">
            <span className="text-sm font-bold text-[#0A2540] flex items-center gap-2"><TrendingUp size={16}/> Tier Breakdown</span>
            {Object.entries(stats.tier_counts).map(([tier, count]) => (
              <div key={tier} className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${tierColor[tier] || 'bg-gray-100 text-gray-600'}`}>{tier.replace('_', ' ')}</span>
                <span className="text-sm font-semibold text-[#0A2540]">{count} colleges</span>
              </div>
            ))}
          </div>
        )}

        {/* ── College Management Table ── */}
        {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}
        <div className="bg-white rounded-xl border border-[#E3E8EF] overflow-hidden">
          {/* Table header */}
          <div className="px-5 py-4 border-b border-[#E3E8EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0A2540]">College Management</h2>
              <p className="text-xs text-[#697386] mt-0.5">{filtered.length} of {colleges.length} colleges</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  type="text" placeholder="Search colleges..."
                  className="pl-8 pr-4 py-2 text-sm border border-[#E3E8EF] rounded-lg outline-none focus:border-blue-500 bg-[#F6F7FB] w-52"
                  value={search} onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button
                onClick={() => { setShowAdd(true); setFormError(''); setForm(BLANK_FORM); }}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus size={15} /> Add College
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-[#697386] text-sm gap-2">
                <RefreshCw size={16} className="animate-spin" /> Loading...
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-[#697386] text-sm">No colleges found.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E3E8EF] text-[10px] uppercase tracking-wider text-[#9DA6B4] font-bold">
                    <th className="px-5 py-3">College</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Tier</th>
                    <th className="px-4 py-3">NIRF</th>
                    <th className="px-4 py-3">Avg Package</th>
                    <th className="px-4 py-3">Fee/yr</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F5]">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-[#F9FAFC] transition-colors">
                      <td className="px-5 py-3">
                        <Link to={`/college/${c.id}`} className="font-semibold text-[#0A2540] hover:text-blue-600 hover:underline transition-colors line-clamp-1 max-w-[220px]">
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[#697386] whitespace-nowrap">{c.city}, {c.state}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${tierColor[c.tier] || 'bg-gray-100 text-gray-600'}`}>
                          {c.tier?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#0A2540] font-semibold">{c.nirf_rank ? `#${c.nirf_rank}` : '—'}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-600">{c.avg_package_lpa ? `₹${c.avg_package_lpa} L` : '—'}</td>
                      <td className="px-4 py-3 text-[#697386]">{c.annual_fee_lpa ? `₹${c.annual_fee_lpa}L` : '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setDeleteId(c.id)}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete college"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ═══ Add College Modal ═══════════════════════════════════════════════ */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3E8EF]">
              <h3 className="text-base font-bold text-[#0A2540]">Add New College</h3>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-[#697386]"><X size={18} /></button>
            </div>
            <form onSubmit={handleAdd} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">College Name *</label>
                  <input required className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. IIT Bombay" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Short Name</label>
                  <input className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.short_name} onChange={e => setForm(p => ({ ...p, short_name: e.target.value }))} placeholder="e.g. IITB" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Established Year</label>
                  <input type="number" className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.established_year} onChange={e => setForm(p => ({ ...p, established_year: e.target.value }))} placeholder="e.g. 1958" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">City *</label>
                  <input required className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} placeholder="Mumbai" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">State *</label>
                  <input required className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Tier *</label>
                  <select required className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white" value={form.tier} onChange={e => setForm(p => ({ ...p, tier: e.target.value }))}>
                    <option value="TIER_1">Tier 1</option>
                    <option value="TIER_2">Tier 2</option>
                    <option value="TIER_3">Tier 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Ownership *</label>
                  <select required className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white" value={form.ownership} onChange={e => setForm(p => ({ ...p, ownership: e.target.value }))}>
                    <option value="GOVERNMENT">Government</option>
                    <option value="PRIVATE">Private</option>
                    <option value="SEMI_GOVERNMENT">Semi-Government</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">NIRF Rank</label>
                  <input type="number" className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.nirf_rank} onChange={e => setForm(p => ({ ...p, nirf_rank: e.target.value }))} placeholder="e.g. 1" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Avg Package (LPA)</label>
                  <input type="number" step="0.1" className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.avg_package_lpa} onChange={e => setForm(p => ({ ...p, avg_package_lpa: e.target.value }))} placeholder="e.g. 24.5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Annual Fee (LPA)</label>
                  <input type="number" step="0.1" className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.annual_fee_lpa} onChange={e => setForm(p => ({ ...p, annual_fee_lpa: e.target.value }))} placeholder="e.g. 2.5" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#0A2540] mb-1">Website</label>
                  <input type="url" className="w-full border border-[#E3E8EF] rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} placeholder="https://iitb.ac.in" />
                </div>
              </div>
              {formError && <p className="text-red-500 text-xs font-medium">{formError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm font-semibold rounded-lg border border-[#E3E8EF] text-[#697386] hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2">
                  {saving ? <><RefreshCw size={14} className="animate-spin" /> Saving...</> : <><Plus size={14} /> Add College</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ Delete Confirm Modal ════════════════════════════════════════════ */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center"><Trash2 size={20} /></div>
              <div>
                <h3 className="font-bold text-[#0A2540]">Delete College</h3>
                <p className="text-xs text-[#697386]">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-[#0A2540]">
              Are you sure you want to delete <strong>{colleges.find(c => c.id === deleteId)?.name}</strong>? All associated programs, placements, and reviews will also be removed.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm font-semibold rounded-lg border border-[#E3E8EF] text-[#697386] hover:bg-slate-50">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="px-5 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-2">
                {deleting ? <><RefreshCw size={14} className="animate-spin" /> Deleting...</> : <><Trash2 size={14} /> Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
