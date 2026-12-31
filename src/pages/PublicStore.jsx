import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Calendar, Download, ExternalLink, Globe, Mail, MessageCircle, Phone, Search, ShoppingBag, Sparkles, Star, X } from 'lucide-react';
import { toRichTextHtml } from '../lib/richText';
import CartDrawer from '../components/store/CartDrawer';
import { addToCart, cartCount, loadCart } from '../store/cartStore';
import { getPublicStore } from '../lib/profileApi';
import { getAccentStyle } from '../lib/storeAccent';

function SocialIcon({ name, className = 'h-4 w-4' }) {
  const c = { className, 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'currentColor' };
  if (name === 'x') return <svg {...c}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
  if (name === 'instagram') return <svg {...c}><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5Zm4.25 4a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Zm0 1.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm5.2-3.55a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/></svg>;
  if (name === 'facebook') return <svg {...c}><path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.916 3.777-3.916 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.776-1.63 1.572v1.886h2.773l-.443 2.91h-2.33V22C18.343 21.245 22 17.083 22 12.06Z"/></svg>;
  if (name === 'linkedin') return <svg {...c}><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM6.814 20.452H3.861V9h2.953v11.452z"/></svg>;
  if (name === 'youtube') return <svg {...c}><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z"/></svg>;
  if (name === 'tiktok') return <svg {...c}><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z"/></svg>;
  if (name === 'whatsapp') return <svg {...c}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.814 9.814 0 0 1 6.988 2.898 9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>;
  if (name === 'website') return <Globe className={className} aria-hidden="true" />;
  if (name === 'email') return <Mail className={className} aria-hidden="true" />;
  if (name === 'phone') return <Phone className={className} aria-hidden="true" />;
  return <Globe className={className} aria-hidden="true" />;
}

function initials(name) {
  const parts = (name || 'Store').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'S') + (parts[1]?.[0] || parts[0]?.[1] || 'T')).toUpperCase();
}

function ProductIcon({ block }) {
  const Icon = block.icon || Download;
  return <Icon className={`h-5 w-5 ${block.dark ? 'text-white' : 'text-primary'}`} aria-hidden="true" />;
}

function CardStars({ rating = 0, count = 0, dark = false }) {
  const r = Math.max(0, Math.min(5, Number(rating || 0)));
  return (
    <div className="flex items-center gap-1.5">
      <div className="inline-flex items-center gap-0.5" aria-label={`${r.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={`h-3.5 w-3.5 ${r >= n - 0.25 ? 'fill-amber-400 text-amber-400' : (dark ? 'text-white/35' : 'text-outline-variant/70')}`} aria-hidden="true" />
        ))}
      </div>
      <span className={`font-label text-[11px] ${dark ? 'text-white/75' : 'text-on-surface-variant'}`}>
        {count > 0 ? `${r.toFixed(1)} · ${count} ${count === 1 ? 'customer' : 'customers'}` : 'No reviews yet'}
      </span>
    </div>
  );
}

function normalizeImages(b) {
  const list = Array.isArray(b?.images) ? b.images : [];
  const normalized = list.map((img) => (typeof img === 'string' ? { url: img } : img)).filter((img) => img && img.url);
  if (!normalized.length && b?.image) normalized.push({ url: b.image });
  return normalized;
}

function mapProduct(p) {
  const price = Number(p.price || 0) / 100;
  const stock = Number(p.stock ?? 0);
  const deliveryFee = Number(p.deliveryFee || 0) / 100;
  const isPhysical = p.type === 'physical';
  const stockLabel = isPhysical ? (stock > 0 ? `${stock} in stock` : 'Out of stock') : '';
  const deliveryLabel = isPhysical ? (deliveryFee > 0 ? `Delivery GHS${deliveryFee.toFixed(2).replace(/\.00$/, '')}` : 'Free delivery') : '';
  return {
    id: p._id,
    slug: p.slug,
    type: p.type || 'paid-download',
    title: p.title,
    subtitle: p.subtitle || p.description || '',
    price,
    image: p.image || p.images?.[0]?.url || '',
    images: normalizeImages(p),
    badge: p.type === 'physical' ? 'Physical' : p.type === 'booking' ? 'Coaching' : (p.price === 0 ? 'Free' : 'Digital'),
    accent: p.type === 'physical' ? 'from-emerald-50 to-primary-tint/30' : p.type === 'booking' ? 'from-primary to-primary-container' : 'from-surface-container to-primary-tint/30',
    dark: p.type === 'booking',
    meta: p.type === 'booking' ? `${p.duration || 60} min session` : '',
    requiresAddress: !!p.requiresAddress,
    deliveryFee,
    stock,
    stockLabel,
    deliveryLabel,
    ratingAverage: Number(p.ratingAverage || 0),
    ratingCount: Number(p.ratingCount || 0),
  };
}

export default function PublicStore() {
  const { handle } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productQuery, setProductQuery] = useState('');
  const [productFilter, setProductFilter] = useState('all');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try { const items = await loadCart(); if (mounted) setCartItems(items); } catch { if (mounted) setCartItems([]); }
    };
    load();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let on = true;
    (async () => {
      setLoading(true); setError('');
      const r = await getPublicStore(handle);
      if (!on) return;
      if (!r.ok) { setError(r.error || 'Store not found.'); setLoading(false); return; }
      setStore(r.store || null);
      setProducts((r.products || []).map(mapProduct));
      setLoading(false);
    })();
    return () => { on = false; };
  }, [handle]);

  const name = store?.displayName || store?.name || 'Your store';
  const storeHandle = store?.handle || handle || '';
  const headline = store?.headline || '';
  const subheadline = store?.subheadline || '';
  const bio = store?.bio || 'Welcome to my store.';
  const about = store?.about || '';
  const a = getAccentStyle(store?.accent || 'Violet');
  const socials = store?.socials || {};
  const contactEmail = store?.contactEmail || '';
  const contactPhone = store?.contactPhone || '';
  const whatsapp = store?.whatsapp || '';
  const socialLinks = [
    socials.website ? { label: 'Website', href: socials.website.startsWith('http') ? socials.website : `https://${socials.website}`, icon: 'website' } : null,
    socials.instagram ? { label: 'Instagram', href: socials.instagram.startsWith('http') ? socials.instagram : `https://instagram.com/${socials.instagram.replace(/^@/, '')}`, icon: 'instagram' } : null,
    socials.x ? { label: 'X', href: socials.x.startsWith('http') ? socials.x : `https://x.com/${socials.x.replace(/^@/, '')}`, icon: 'x' } : null,
    socials.facebook ? { label: 'Facebook', href: socials.facebook.startsWith('http') ? socials.facebook : `https://facebook.com/${socials.facebook.replace(/^@/, '')}`, icon: 'facebook' } : null,
    socials.linkedin ? { label: 'LinkedIn', href: socials.linkedin.startsWith('http') ? socials.linkedin : `https://${socials.linkedin}`, icon: 'linkedin' } : null,
    socials.youtube ? { label: 'YouTube', href: socials.youtube.startsWith('http') ? socials.youtube : `https://${socials.youtube}`, icon: 'youtube' } : null,
    socials.tiktok ? { label: 'TikTok', href: socials.tiktok.startsWith('http') ? socials.tiktok : `https://tiktok.com/@${socials.tiktok.replace(/^@/, '')}`, icon: 'tiktok' } : null,
    contactEmail ? { label: 'Email', href: `mailto:${contactEmail}`, icon: 'email' } : null,
    whatsapp ? { label: 'WhatsApp', href: whatsapp.startsWith('http') ? whatsapp : `https://wa.me/${whatsapp.replace(/[^\d+]/g, '')}`, icon: 'whatsapp' } : null,
    contactPhone && !whatsapp ? { label: 'Phone', href: `tel:${contactPhone.replace(/\s+/g, '')}`, icon: 'phone' } : null,
  ].filter(Boolean);
  const storePath = `/store/${storeHandle}`;
  const storeUrl = `${window.location.origin}${storePath}`;
  const storeLabel = storeUrl.replace(/^https?:\/\//, '');
  const shareUrl = storeUrl;

  useEffect(() => { document.title = `${name} | kofiLartey`; }, [name]);

  useEffect(() => {
    const sync = async () => { try { setCartItems(await loadCart()); } catch {} };
    window.addEventListener('kl:cart-updated', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => { window.removeEventListener('kl:cart-updated', sync); window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
  }, []);

  const onAddToCart = async (block) => {
    if (block.type === 'physical' && Number(block.stock || 0) <= 0) return;
    const image = block.images?.[0]?.url || block.image || '';
    await addToCart({ id: block.id, title: block.title, price: block.price || 0, subtitle: block.subtitle, image, slug: block.slug || '', type: block.type || 'paid-download', qty: 1, handle: storeHandle });
    setCartItems(await loadCart());
    setCartOpen(true);
  };

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(storeUrl); } catch {
      const ta = document.createElement('textarea'); ta.value = storeUrl; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  };

  const normalizedQuery = productQuery.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    const matchesFilter = productFilter === 'all' ? true : p.type === productFilter;
    const haystack = [p.title, p.subtitle, p.badge, p.meta, p.type].filter(Boolean).join(' ').toLowerCase();
    const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
    return matchesFilter && matchesQuery;
  });
  const productFilters = [
    { key: 'all', label: 'All' },
    { key: 'paid-download', label: 'Digital' },
    { key: 'booking', label: 'Booking' },
    { key: 'physical', label: 'Physical' },
    { key: 'free-download', label: 'Free' },
  ].filter((f) => f.key === 'all' || products.some((p) => p.type === f.key));

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body selection:bg-primary-tint selection:text-on-primary-tint">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className={`absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full ${a.glowA} blur-3xl`} />
        <div className={`absolute top-32 right-[-120px] w-[380px] h-[380px] rounded-full ${a.glowB} blur-3xl`} />
        <div className={`absolute bottom-0 left-1/3 w-[320px] h-[320px] rounded-full ${a.glowC} blur-3xl`} />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center min-w-0" aria-label="kofiLartey home">
            <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={copyLink} className="hidden sm:inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
              <ExternalLink className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
              <span>{copied ? 'Link copied' : storeLabel}</span>
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="relative inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
              <ShoppingBag className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount(cartItems) > 0 ? <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary text-on-primary text-[10px] font-label inline-flex items-center justify-center">{cartCount(cartItems)}</span> : null}
            </button>
            <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-4 sm:px-5 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm">
              <span>Browse products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-7">
              <div className={`inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 shadow-sm ${a.badge}`}>
                <span className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />
                <span className="font-label text-label-sm">Available for new clients</span>
              </div>

              <div className="flex items-start gap-4 sm:gap-5">
                <div className="relative shrink-0">
                  {store?.avatar ? (
                    <img src={store.avatar} alt={name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shadow-md ring-1 ring-black/5" />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-title-lg shadow-md">
                      {initials(name)}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center shadow-sm">
                    <BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-label text-[11px] tracking-[0.14em] uppercase +a.price+ opacity-80">Creator store</p>
                  <h1 className="mt-1 font-display text-[34px] leading-[38px] sm:text-[44px] sm:leading-[48px] text-on-surface tracking-tight">{name}</h1>
                  {headline ? <p className="mt-3 font-title text-title-md sm:text-title-lg text-on-surface/90 max-w-xl">{headline}</p> : null}
                  {subheadline ? <p className="mt-2 font-body text-body-sm sm:text-body-md text-on-surface-variant max-w-xl leading-7">{subheadline}</p> : null}

                  {socialLinks.length ? (
                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      {socialLinks.map(({ label, href, icon }) => (
                        <a key={label} href={href} target={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : '_blank'} rel={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : 'noreferrer'} aria-label={label} title={label} className={`inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant/70 bg-surface-container-lowest text-on-surface-variant transition-colors ${a.ring}`}>
                          <SocialIcon name={icon} className="h-4 w-4" />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#products" className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-label text-label-lg transition-colors shadow-md ${a.btn}`}>
                  Explore resources
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link to={`/store/${storeHandle}/book`} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors">
                  <Calendar className={`h-4 w-4 ${a.price}`} aria-hidden="true" />
                  Book a call
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                  <Globe className={`h-4 w-4 ${a.price}`} aria-hidden="true" />
                  <span className="font-title text-on-surface">{storeLabel}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5 lg:items-end">
              <div className="w-full max-w-[440px] rounded-2xl border border-outline-variant/60 bg-surface-container-lowest/80 p-5 sm:p-6 shadow-sm">
                <p className="font-label text-[11px] tracking-[0.12em] uppercase text-on-surface-variant/80">About</p>
                <div
                  className="mt-3 font-body text-[13px] leading-6 text-on-surface-variant text-pretty [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:space-y-1.5 [&_li]:my-0 [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold [&_strong]:text-on-surface [&_p]:mb-3 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: toRichTextHtml(bio || about || 'Welcome to my store.') }}
                />
              </div>

              <div className="w-full max-w-[440px] rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest/80 backdrop-blur-sm p-5 sm:p-6 shadow-[0_20px_60px_-20px_rgba(124,58,237,0.20)]">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl inline-flex items-center justify-center ${a.icon}`}><Sparkles className="h-5 w-5" aria-hidden="true" /></div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Your storefront</p>
                      <p className="font-headline text-title-lg text-on-surface">{loading ? 'Loading...' : (products.length ? `${products.length} product${products.length===1?'':'s'} available` : 'Ready for your first product')}</p>
                    </div>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">{loading ? 'Loading store details.' : (products.length ? 'Browse the products and services below.' : 'Products added in the dashboard will appear here.')}</p>
                  <div className="flex items-end justify-between gap-4 pt-1">
                    <div className="min-w-0">
                      <p className="font-label text-label-sm text-on-surface-variant">Store link</p>
                      <p className="font-title text-title-md text-on-surface truncate">{storeLabel}</p>
                    </div>
                    <Link to="/dashboard/store-editor" className="inline-flex items-center gap-2 rounded-full bg-on-surface text-surface px-4 py-2.5 font-label text-label-md hover:bg-on-surface/90 transition-colors shrink-0">
                      Set up store
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="products" className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="flex flex-col gap-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <p className="font-label text-label-md text-primary uppercase tracking-wide">Resources</p>
                <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight">Products & services</h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-xl">Practical tools and coaching to help you move forward faster.</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest border border-outline-variant/70 px-4 py-2 font-label text-label-sm text-on-surface-variant shadow-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${a.dot}`} aria-hidden="true" />
                Instant delivery on digital products
              </div>
            </div>

            {!loading && !error && products.length > 0 ? (
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <label className="relative flex-1 max-w-xl">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant pointer-events-none" aria-hidden="true" />
                  <input
                    type="search"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search products or services..."
                    className="w-full rounded-full border border-outline-variant/70 bg-surface-container-lowest pl-11 pr-10 py-3 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
                  />
                  {productQuery ? (
                    <button type="button" onClick={() => setProductQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {productFilters.map((f) => (
                    <button key={f.key} type="button" onClick={() => setProductFilter(f.key)} className={`rounded-full px-3.5 py-2 font-label text-label-sm border transition-colors ${productFilter === f.key ? `${a.btn} border-transparent` : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/70 hover:text-on-surface hover:bg-surface-container-low'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
          {loading ? <p className="font-body text-body-md text-on-surface-variant">Loading products...</p> : null}
          {!loading && !error && products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/40 px-6 py-10 text-center">
              <p className="font-title text-title-lg text-on-surface">No products yet</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">This store hasn't published any products.</p>
            </div>
          ) : null}
          {!loading && !error && products.length > 0 && filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/40 px-6 py-10 text-center">
              <p className="font-title text-title-lg text-on-surface">No matching products</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">Try a different search or filter.</p>
              <button type="button" onClick={() => { setProductQuery(''); setProductFilter('all'); }} className="mt-4 inline-flex items-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Clear filters</button>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProducts.map((block) => (
              <article key={block.id} id={block.type === 'booking' ? 'booking' : undefined} className={`group relative rounded-[24px] border overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(124,58,237,0.30)] ${block.dark ? 'bg-gradient-to-br from-primary to-primary-container border-primary/40 text-on-primary' : 'bg-surface-container-lowest border-outline-variant/70 shadow-sm'}`}>
                <div className={`relative h-52 bg-gradient-to-br ${block.accent} overflow-hidden`}>
                  {block.images?.length ? (
                    <>
                      <img src={(block.images[0]).url || block.images[0]} alt={block.title} className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/0 to-black/10" aria-hidden="true" />
                    </>
                  ) : null}
                  <div className="relative p-5 flex items-start justify-between gap-3">
                    <div className={`w-11 h-11 rounded-2xl inline-flex items-center justify-center ${block.dark ? 'bg-white/15 backdrop-blur-sm' : 'bg-surface-container-lowest/85 shadow-sm border border-white/60'}`}>
                      <ProductIcon block={block} />
                    </div>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-sm ${block.dark ? 'bg-white/15 text-white backdrop-blur-sm' : 'bg-surface-container-lowest/90 text-on-surface border border-outline-variant/50'}`}>{block.badge}</span>
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className={`font-headline text-headline-sm ${block.dark ? 'text-white' : 'text-on-surface'}`}>{block.title}</h3>
                      <span className={`font-headline text-title-lg tabular-nums shrink-0 ${block.dark ? 'text-white' : 'text-on-surface'}`}>{block.price === 0 ? 'Free' : `GHS${block.price}`}</span>
                    </div>
                    <p className={`font-body text-body-sm ${block.dark ? 'text-white/80' : 'text-on-surface-variant'}`}>{block.subtitle}</p>
                    <CardStars rating={block.ratingAverage} count={block.ratingCount} dark={block.dark} />
                    {block.meta ? <p className={`font-label text-label-sm ${block.dark ? 'text-white/75' : 'text-on-surface-variant'}`}>{block.meta}</p> : null}
                    {block.type === 'physical' ? (
                      <div className={`mt-2 flex flex-wrap gap-2 ${block.dark ? 'text-white/80' : ''}`}>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-label-sm border ${block.dark ? 'border-white/20 bg-white/10 text-white' : 'border-outline-variant bg-surface-container-low text-on-surface-variant'}`}>{block.stockLabel}</span>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-label-sm border ${block.dark ? 'border-white/20 bg-white/10 text-white' : 'border-outline-variant bg-surface-container-low text-on-surface-variant'}`}>{block.deliveryLabel}</span>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className={`font-body text-label-sm ${block.dark ? 'text-white/70' : 'text-on-surface-variant'}`}>{block.type === 'booking' ? 'Book instantly' : block.price === 0 ? 'Get it free' : 'Instant access'}</span>
                    {block.type === 'booking' ? (
                      <Link to={`/store/${storeHandle}/book${block.type === 'booking' ? `?product=${block.id}` : ''}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : a.btn}`}>
                        <span>Book now</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => onAddToCart(block)} disabled={block.type === 'physical' && Number(block.stock || 0) <= 0} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-label text-label-md transition-colors border ${block.dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add</span>
                        </button>
                        {block.slug ? (
                          block.type === 'physical' && Number(block.stock || 0) <= 0 ? (
                            <span className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md border border-outline-variant bg-surface-container text-on-surface-variant cursor-not-allowed">Out of stock</span>
                          ) : (
                            <Link to={`/store/${storeHandle}/products/${block.slug}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : a.btn}`}>
                              <span>{block.price === 0 ? 'Get free' : 'Buy now'}</span>
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </Link>
                          )
                        ) : (
                          <button type="button" onClick={() => onAddToCart(block)} disabled={block.type === 'physical' && Number(block.stock || 0) <= 0} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${a.btn}`}>
                            <span>{block.type === 'physical' && Number(block.stock || 0) <= 0 ? 'Out of stock' : 'Buy now'}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
          <div className="rounded-[32px] bg-gradient-to-br from-primary to-primary-container p-8 sm:p-12 text-on-primary flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-[0_24px_70px_-20px_rgba(124,58,237,0.55)]">
            <div className="flex flex-col gap-3 max-w-2xl">
              <p className="font-label text-label-md text-white/75 uppercase tracking-wide">Ready when you are</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-white tracking-tight">Take the next step in your career.</h2>
              <p className="font-body text-body-lg text-white/80">Grab a template, book a session, or start with a free resource.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-white text-primary px-6 py-3 font-label text-label-lg hover:bg-white/90 transition-colors">Browse products<ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 font-label text-label-lg text-white hover:bg-white/15 transition-colors"><ExternalLink className="h-4 w-4" aria-hidden="true" />{copied ? 'Copied!' : 'Copy store link'}</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-lowest/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3"><img src="/kofilartey-logo.png" alt="kofiLartey" className="h-7 w-auto" draggable="false" /><span className="font-body text-label-sm text-on-surface-variant">by {name}</span></div>
            <p className="font-body text-body-sm text-on-surface-variant">Helping professionals grow with confidence.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="flex items-center gap-2 flex-wrap">
              {(socialLinks.length ? socialLinks : [{ label: 'Website', href: storeUrl, icon: 'website' }, ...(contactEmail ? [{ label: 'Email', href: `mailto:${contactEmail}`, icon: 'email' }] : [])]).slice(0, 6).map(({ icon, label, href }) => (
                <a key={label} href={href} target={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : '_blank'} rel={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : 'noreferrer'} aria-label={label} title={label} className={`w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant inline-flex items-center justify-center transition-colors ${a.ring}`}><SocialIcon name={icon} className="h-4 w-4" /></a>
              ))}
            </div>
            <p className="font-body text-label-sm text-on-surface-variant">Powered by <span className="font-title text-on-surface">kofiLartey</span></p>
          </div>
        </div>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={(items) => {
        setCartOpen(false);
        const list = items && items.length ? items : loadCart();
        if (!list.length) return;
        if (list.length === 1 && list[0].slug && list[0].type !== 'free-download' && Number(list[0].price || 0) > 0) { navigate(`/store/${storeHandle}/products/${list[0].slug}/checkout`, { state: { fromCart: true } }); return; }
        if (list.length === 1 && (!list[0].slug || list[0].type === 'free-download' || Number(list[0].price || 0) <= 0)) { if (list[0].slug && (list[0].type === 'free-download' || Number(list[0].price || 0) <= 0)) { navigate(`/store/${storeHandle}/products/${list[0].slug}`); return; } navigate(`/store/${storeHandle}/checkout`, { state: { cartItems: list } }); return; }
        navigate(`/store/${storeHandle}/checkout`, { state: { cartItems: list } });
      }} />
    </div>
  );
}
