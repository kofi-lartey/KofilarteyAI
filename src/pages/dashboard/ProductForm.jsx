import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Image as ImageIcon, Package, Plus, Trash2, Truck } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import ConfirmModal from '../../components/ui/ConfirmModal';

const PRODUCT_KEY = 'kl_product_catalog_v1';

const DEFAULTS = {
  'preview-cv': { id:'preview-cv', type:'paid-download', kind: 'Paid download', title: 'Executive CV Template Pack', price: '29', fileName: 'Executive_CV_Pack_v3.zip', fileSize: '4.2 MB', description: 'ATS-tested 1-page and 2-page CV templates in Word and Figma, built from 400+ senior product and operations hires. Includes action-verb prompts and a quick-start formatting guide.', images: [], variants: [], stock: '', deliveryFee: '', requiresAddress: false, status: 'active' },
  'preview-playbook': { id:'preview-playbook', type:'paid-download', kind: 'Paid download', title: 'Hiring Manager Playbook', price: '39', fileName: 'Hiring_Manager_Playbook.pdf', fileSize: '2.1 MB', description: 'A practical guide to hiring manager interviews, scorecards, and follow-up strategy.', images: [], variants: [], stock: '', deliveryFee: '', requiresAddress: false, status: 'active' },
  'preview-free': { id:'preview-free', type:'free-download', kind: 'Free download', title: 'LinkedIn Profile Checklist', price: '0', fileName: 'LinkedIn_Profile_Checklist.pdf', fileSize: '0.8 MB', description: 'A concise checklist to improve your LinkedIn profile for recruiter search and outreach.', images: [], variants: [], stock: '', deliveryFee: '', requiresAddress: false, status: 'active' },
};

function loadCatalog() {
  try { const raw = localStorage.getItem(PRODUCT_KEY); const v = raw ? JSON.parse(raw) : {}; return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
function saveCatalog(c) { localStorage.setItem(PRODUCT_KEY, JSON.stringify(c)); }

function emptyPhysical() {
  return { id: '', type: 'physical', kind: 'Physical product', title: 'New physical product', price: '45', description: 'Describe your product, materials, sizing, and what makes it special.', fileName: '', fileSize: '', images: [], variants: [{ id: 'v1', name: 'Size', options: 'S, M, L, XL' }, { id: 'v2', name: 'Color', options: 'Black, Sand' }], stock: '25', deliveryFee: '4.99', requiresAddress: true, status: 'active' };
}

export default function ProductForm() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedType = searchParams.get('type');
  const catalog = useMemo(() => loadCatalog(), []);
  const initial = useMemo(() => {
    if (productId && catalog[productId]) return { ...emptyPhysical(), ...catalog[productId] };
    if (productId && DEFAULTS[productId]) return { ...emptyPhysical(), ...DEFAULTS[productId] };
    if (requestedType === 'physical') return emptyPhysical();
    if (requestedType === 'free-download') return { ...emptyPhysical(), ...DEFAULTS['preview-free'], id:'', type:'free-download', kind:'Free download', title:'New free download', price:'0' };
    if (requestedType === 'booking') { return { ...emptyPhysical(), id:'', type:'booking', kind:'Booking', title:'1:1 Coaching Session', price:'60', description:'A focused session. Add what buyers should prepare.', requiresAddress:false }; }
    if (requestedType === 'link') return { ...emptyPhysical(), id:'', type:'link', kind:'Link', title:'New link', price:'0', description:'Send visitors to an external link.', requiresAddress:false };
    return { ...emptyPhysical(), ...DEFAULTS['preview-cv'], id:'', type:'paid-download', kind:'Paid download', title:'New digital product', price:'29' };
  }, [productId, requestedType, catalog]);

  const [form, setForm] = useState(initial);
  const [confirmSave, setConfirmSave] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => { if (savedMsg) { const t = setTimeout(() => setSavedMsg(''), 1800); return () => clearTimeout(t); } }, [savedMsg]);

  const isPhysical = form.type === 'physical';
  const isDigital = form.type === 'paid-download' || form.type === 'free-download';
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const onFilePick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    set({ fileName: f.name, fileSize: `${(f.size / (1024 * 1024)).toFixed(1)} MB` });
  };

  const onImagePick = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 8);
    if (!files.length) return;
    const reads = await Promise.all(files.map((file) => new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve({ id: `img-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, name: file.name, url: String(r.result) });
      r.onerror = () => resolve(null);
      r.readAsDataURL(file);
    })));
    const next = [...(form.images || []), ...reads.filter(Boolean)].slice(0, 8);
    set({ images: next });
    if (!form.images?.length && next.length) setPreviewIndex(0);
    e.target.value = '';
  };

  const removeImage = (id) => set({ images: (form.images || []).filter((img) => img.id !== id) });
  const updateVariant = (id, patch) => set({ variants: (form.variants || []).map((v) => v.id === id ? { ...v, ...patch } : v) });
  const addVariant = () => set({ variants: [...(form.variants || []), { id: `v-${Date.now()}`, name: 'Option', options: '' }] });
  const removeVariant = (id) => set({ variants: (form.variants || []).filter((v) => v.id !== id) });

  const goBack = () => navigate('/dashboard/store-editor');

  const doSave = () => {
    const id = form.id || productId || `p-${Date.now()}`;
    const next = { ...form, id };
    const all = loadCatalog();
    all[id] = next;
    saveCatalog(all);
    // also upsert into blocks so editor/store can see it
    try {
      const raw = localStorage.getItem('kl_custom_blocks_v1');
      const blocks = raw ? JSON.parse(raw) : [];
      const block = {
        id,
        type: next.type,
        title: next.title,
        subtitle: next.type === 'physical' ? `Physical product · £${next.price} · Stock ${next.stock || 0}` : next.type === 'free-download' ? 'Free download · Lead magnet' : next.type === 'booking' ? `Booking · £${next.price}` : next.type === 'link' ? 'Link' : `Paid download · £${next.price}`,
        price: Number(next.price || 0),
        iconKey: next.type === 'physical' ? 'package' : next.type === 'booking' ? 'video' : next.type === 'free-download' ? 'download' : 'file',
        editHref: `/dashboard/store-editor/product/${id}`,
        product: next,
      };
      const idx = blocks.findIndex((b) => b.id === id);
      const merged = idx >= 0 ? blocks.map((b) => b.id === id ? { ...b, ...block } : b) : [...blocks, block];
      localStorage.setItem('kl_custom_blocks_v1', JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent('kl:blocks-updated'));
    } catch {}
    setSavedMsg('Saved');
    setConfirmSave(false);
    setTimeout(goBack, 250);
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button type="button" onClick={goBack} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-on-surface">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Store editor</span>
            </button>
            <span className="text-outline-variant" aria-hidden="true">/</span>
            <h1 className="font-headline text-headline-md text-on-surface truncate">{form.kind || 'Product'}</h1>
            {isPhysical ? <span className="inline-flex items-center gap-1 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm"><Package className="h-3.5 w-3.5" aria-hidden="true" />Physical</span> : null}
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            {savedMsg ? <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3 py-1 font-label text-label-sm"><Check className="h-3.5 w-3.5" aria-hidden="true" />{savedMsg}</span> : null}
            <button type="button" onClick={goBack} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-lg hover:bg-surface-container-low">Cancel</button>
            <button type="button" onClick={() => setConfirmSave(true)} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container">Save block</button>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl max-w-4xl w-full mx-auto flex flex-col gap-6 lg:gap-gutter-xl">
          <form className="rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm p-4 sm:p-6 lg:p-gutter-xl flex flex-col gap-6 lg:gap-gutter-xl" onSubmit={(e) => e.preventDefault()}>
            {isDigital ? (
              <section className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">Digital file</span>
                <label className="rounded-md border-2 border-dashed border-outline-variant bg-surface-container-low p-gutter-xl flex flex-col items-center text-center gap-gutter-sm cursor-pointer">
                  <input type="file" className="hidden" onChange={onFilePick} />
                  <span className="w-12 h-12 rounded-full bg-primary-tint text-on-primary-tint inline-flex items-center justify-center"><ImageIcon className="h-6 w-6" aria-hidden="true" /></span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-on-surface">Drop your file here</span>
                    <span className="font-body text-body-sm text-on-surface-variant">PDF, DOCX, ZIP, or media up to 250 MB</span>
                  </div>
                  <span className="mt-1 rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container">Browse files</span>
                </label>
                {form.fileName ? (
                  <div className="rounded bg-surface-container-low border border-outline-variant/60 px-gutter-md py-2.5 flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <span className="font-label text-label-md text-on-surface truncate">{form.fileName}</span>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">{form.fileSize}</span>
                    </div>
                    <button type="button" aria-label="Remove file" onClick={() => set({ fileName: '', fileSize: '' })} className="text-on-surface-variant hover:text-error"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                ) : null}
              </section>
            ) : null}

            <section className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-label-md text-on-surface">Product images</span>
                  <p className="font-body text-label-sm text-on-surface-variant mt-0.5">Add multiple images and preview how they will appear.</p>
                </div>
                <span className="font-body text-label-sm text-on-surface-variant">{(form.images || []).length}/8</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7">
                  <div className="relative aspect-[4/3] rounded-2xl border border-outline-variant overflow-hidden bg-surface-container-low">
                    {(form.images || []).length ? (
                      <img src={(form.images || [])[Math.min(previewIndex, (form.images || []).length - 1)]?.url} alt={(form.images || [])[Math.min(previewIndex, (form.images || []).length - 1)]?.name || 'Product preview'} className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-on-surface-variant">
                        <ImageIcon className="h-8 w-8" aria-hidden="true" />
                        <p className="font-title text-title-md text-on-surface">No images yet</p>
                        <p className="font-body text-body-sm">Add photos to show a product preview.</p>
                      </div>
                    )}
                    {(form.images || []).length > 1 ? (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-sm">
                        {(form.images || []).map((img, i) => (
                          <button key={img.id} type="button" aria-label={`Preview image ${i + 1}`} onClick={() => setPreviewIndex(i)} className={`w-2 h-2 rounded-full ${i === Math.min(previewIndex, (form.images || []).length - 1) ? 'bg-white' : 'bg-white/50'}`} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <div className="grid grid-cols-3 gap-3">
                    {(form.images || []).map((img, i) => (
                      <div key={img.id} className={`relative aspect-square rounded-xl border overflow-hidden bg-surface-container-low ${i === Math.min(previewIndex, (form.images || []).length - 1) ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant'}`}>
                        <button type="button" onClick={() => setPreviewIndex(i)} className="block w-full h-full" aria-label={`Select image ${i + 1}`}>
                          <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                        </button>
                        <button type="button" onClick={() => { removeImage(img.id); setPreviewIndex((p) => Math.max(0, p - (i <= p ? 1 : 0))); }} aria-label="Remove image" className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-surface-container-lowest/95 border border-outline-variant text-on-surface-variant hover:text-error inline-flex items-center justify-center shadow-sm"><Trash2 className="h-3 w-3" aria-hidden="true" /></button>
                      </div>
                    ))}
                    <label className="aspect-square rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low/50 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-surface-container-low transition-colors">
                      <input type="file" accept="image/*" multiple className="hidden" onChange={onImagePick} />
                      <ImageIcon className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
                      <span className="font-label text-label-sm text-on-surface-variant">Add photos</span>
                    </label>
                  </div>
                  <p className="mt-3 font-body text-label-sm text-on-surface-variant">First image is used as the cover on your public store.</p>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
              <label className="md:col-span-8 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">{isPhysical ? 'Product name' : 'Product title'}</span>
                <input type="text" value={form.title} onChange={(e) => set({ title: e.target.value })} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
              </label>
              <label className="md:col-span-4 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Price (£)</span>
                <div className="flex items-center rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                  <span className="font-title text-title-md text-on-surface-variant mr-2 select-none">£</span>
                  <input type="number" min="0" value={form.price} onChange={(e) => set({ price: e.target.value })} className="w-full min-w-0 border-0 bg-transparent p-0 font-title text-title-md text-on-surface tabular-nums focus:ring-0 outline-none" />
                </div>
              </label>
            </div>

            {isPhysical ? (
              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="font-label text-label-md text-on-surface">Variants</span>
                    <p className="font-body text-label-sm text-on-surface-variant mt-0.5">Add options like size or color.</p>
                  </div>
                  <button type="button" onClick={addVariant} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><Plus className="h-3.5 w-3.5" aria-hidden="true" />Add variant</button>
                </div>
                <div className="flex flex-col gap-3">
                  {(form.variants || []).map((v) => (
                    <div key={v.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end rounded-xl border border-outline-variant/70 bg-surface-container-low/30 p-3">
                      <label className="sm:col-span-4 flex flex-col gap-1.5">
                        <span className="font-label text-label-sm text-on-surface-variant">Option name</span>
                        <input value={v.name} onChange={(e) => updateVariant(v.id, { name: e.target.value })} placeholder="Size" className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2.5 font-body text-body-sm text-on-surface outline-none focus:border-primary" />
                      </label>
                      <label className="sm:col-span-7 flex flex-col gap-1.5">
                        <span className="font-label text-label-sm text-on-surface-variant">Values (comma separated)</span>
                        <input value={v.options} onChange={(e) => updateVariant(v.id, { options: e.target.value })} placeholder="S, M, L" className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2.5 font-body text-body-sm text-on-surface outline-none focus:border-primary" />
                      </label>
                      <div className="sm:col-span-1 flex justify-end">
                        <button type="button" onClick={() => removeVariant(v.id)} aria-label="Remove variant" className="w-10 h-10 rounded-lg border border-outline-variant text-on-surface-variant hover:text-error hover:bg-surface-container-low inline-flex items-center justify-center"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {isPhysical ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Stock quantity</span>
                  <input type="number" min="0" value={form.stock} onChange={(e) => set({ stock: e.target.value })} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-body-md text-on-surface focus:border-primary outline-none" />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Delivery fee (£)</span>
                  <input type="number" min="0" step="0.01" value={form.deliveryFee} onChange={(e) => set({ deliveryFee: e.target.value })} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-body-md text-on-surface focus:border-primary outline-none" />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Order status</span>
                  <select value={form.status} onChange={(e) => set({ status: e.target.value })} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-body-sm text-on-surface focus:border-primary outline-none">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="out_of_stock">Out of stock</option>
                  </select>
                </label>
              </div>
            ) : null}

            {isPhysical ? (
              <div className="rounded-xl border border-outline-variant/70 bg-surface-container-low/30 p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Truck className="h-5 w-5" aria-hidden="true" /></div>
                <div className="flex-1">
                  <p className="font-title text-title-md text-on-surface">Delivery address</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Collect a delivery address at checkout for physical orders.</p>
                </div>
                <button type="button" role="switch" aria-checked={!!form.requiresAddress} onClick={() => set({ requiresAddress: !form.requiresAddress })} className={`mt-1 relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${form.requiresAddress ? 'bg-primary' : 'bg-outline-variant'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${form.requiresAddress ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ) : null}

            <section className="flex flex-col gap-gutter-sm">
              <label htmlFor="product-desc" className="font-label text-label-md text-on-surface">Description</label>
              <textarea id="product-desc" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} className="w-full rounded border border-outline-variant bg-surface-container-lowest p-gutter-md font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
            </section>
          </form>
        </main>
      </div>
      <ConfirmModal open={confirmSave} title="Save product changes?" message="This will save your product block details locally for this demo storefront." confirmLabel="Save" onClose={() => setConfirmSave(false)} onConfirm={doSave} />
    </DashboardLayout>
  );
}
