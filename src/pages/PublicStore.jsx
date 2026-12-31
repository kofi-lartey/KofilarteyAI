import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Calendar, Camera, Download, ExternalLink, Globe, Link2, Mail, MessageCircle, Music2, Phone, Play, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { toRichTextHtml } from '../lib/richText';
import CartDrawer from '../components/store/CartDrawer';
import { addToCart, cartCount, loadCart } from '../store/cartStore';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getPublicStore } from '../lib/profileApi';

function initials(name) {
  const parts = (name || 'Store').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'S') + (parts[1]?.[0] || parts[0]?.[1] || 'T')).toUpperCase();
}

function ProductIcon({ block }) {
  const Icon = block.icon || Download;
  return <Icon className={`h-5 w-5 ${block.dark ? 'text-white' : 'text-primary'}`} aria-hidden="true" />;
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
  const deliveryLabel = isPhysical ? (deliveryFee > 0 ? `Delivery £${deliveryFee.toFixed(2).replace(/\.00$/, '')}` : 'Free delivery') : '';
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
  const socials = store?.socials || {};
  const contactEmail = store?.contactEmail || '';
  const contactPhone = store?.contactPhone || '';
  const whatsapp = store?.whatsapp || '';
  const socialLinks = [
    socials.website ? { label: 'Website', href: socials.website.startsWith('http') ? socials.website : `https://${socials.website}`, Icon: Globe } : null,
    socials.instagram ? { label: 'Instagram', href: socials.instagram.startsWith('http') ? socials.instagram : `https://instagram.com/${socials.instagram.replace(/^@/, '')}`, Icon: Camera } : null,
    socials.x ? { label: 'X', href: socials.x.startsWith('http') ? socials.x : `https://x.com/${socials.x.replace(/^@/, '')}`, Icon: Globe } : null,
    socials.facebook ? { label: 'Facebook', href: socials.facebook.startsWith('http') ? socials.facebook : `https://facebook.com/${socials.facebook.replace(/^@/, '')}`, Icon: Globe } : null,
    socials.linkedin ? { label: 'LinkedIn', href: socials.linkedin.startsWith('http') ? socials.linkedin : `https://${socials.linkedin}`, Icon: Link2 } : null,
    socials.youtube ? { label: 'YouTube', href: socials.youtube.startsWith('http') ? socials.youtube : `https://${socials.youtube}`, Icon: Play } : null,
    socials.tiktok ? { label: 'TikTok', href: socials.tiktok.startsWith('http') ? socials.tiktok : `https://tiktok.com/@${socials.tiktok.replace(/^@/, '')}`, Icon: Music2 } : null,
    contactEmail ? { label: 'Email', href: `mailto:${contactEmail}`, Icon: Mail } : null,
    whatsapp ? { label: 'WhatsApp', href: whatsapp.startsWith('http') ? whatsapp : `https://wa.me/${whatsapp.replace(/[^\d+]/g, '')}`, Icon: MessageCircle } : null,
    contactPhone && !whatsapp ? { label: 'Phone', href: `tel:${contactPhone.replace(/\s+/g, '')}`, Icon: Phone } : null,
  ].filter(Boolean);
  const storePath = `/store/${storeHandle}`;
  const storeUrl = `${window.location.origin}/${storeHandle}`;
  const storeLabel = `kofiLartey.com/${storeHandle}`;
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

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body selection:bg-primary-tint selection:text-on-primary-tint">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-32 right-[-120px] w-[380px] h-[380px] rounded-full bg-coral-tint blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[320px] h-[320px] rounded-full bg-primary-tint/70 blur-3xl" />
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
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start rounded-full bg-surface-container-lowest border border-outline-variant/70 px-3 py-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-surface-variant">Available for new clients</span>
              </div>

              <div className="flex items-start gap-5">
<div className="relative shrink-0">
                  {store?.avatar ? (
                    <img src={store.avatar} alt={name} className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover shadow-lg" />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-headline-md shadow-lg">
                      {initials(name)}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center shadow-sm">
                    <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex flex-col gap-2 min-w-0">
                  <p className="font-label text-label-md text-primary tracking-wide uppercase">Creator store</p>
                  <h1 className="font-display text-[40px] leading-[46px] sm:text-display-lg text-on-surface tracking-tight">{name}</h1>
                  {headline ? <p className="font-title text-title-lg text-on-surface/85">{headline}</p> : null}
                  {subheadline ? <p className="font-body text-body-md text-on-surface-variant max-w-2xl">{subheadline}</p> : null}
                  <div
                    className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold [&_p]:mb-2 [&_p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: toRichTextHtml(bio) }}
                  />
                  {about ? <p className="font-body text-body-md text-on-surface-variant max-w-2xl whitespace-pre-line">{about}</p> : null}
                  {socialLinks.length ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {socialLinks.map(({ label, href, Icon }) => (
                        <a key={label} href={href} target={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : '_blank'} rel={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : 'noreferrer'} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low hover:border-primary/20 transition-colors">
                          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>{label}</span>
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-container transition-colors shadow-md">
                  Explore resources
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link to={`/store/${storeHandle}/book`} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors">
                  <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                  Book a call
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                  <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="font-title text-on-surface">{storeLabel}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest/80 backdrop-blur-sm p-6 shadow-[0_20px_60px_-20px_rgba(124,58,237,0.25)]">
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center"><Sparkles className="h-6 w-6" aria-hidden="true" /></div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Your storefront</p>
                      <p className="font-headline text-headline-sm text-on-surface">{loading ? 'Loading…' : (products.length ? `${products.length} product${products.length===1?'':'s'} available` : 'Ready for your first product')}</p>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">{loading ? 'Loading store details.' : (products.length ? 'Browse the products and services below.' : 'Products added in the dashboard will appear here.')}</p>
                  <div className="flex items-end justify-between gap-4 pt-1">
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant">Store link</p>
                      <p className="font-headline text-headline-sm text-on-surface truncate">{storeLabel}</p>
                    </div>
                    <Link to="/dashboard/store-editor" className="inline-flex items-center gap-2 rounded-full bg-on-surface text-surface px-5 py-3 font-label text-label-md hover:bg-on-surface/90 transition-colors">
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
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-2">
              <p className="font-label text-label-md text-primary uppercase tracking-wide">Resources</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight">Products & services</h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-xl">Practical tools and coaching to help you move forward faster.</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest border border-outline-variant/70 px-4 py-2 font-label text-label-sm text-on-surface-variant shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              Instant delivery on digital products
            </div>
          </div>

          {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
          {loading ? <p className="font-body text-body-md text-on-surface-variant">Loading products…</p> : null}
          {!loading && !error && products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/40 px-6 py-10 text-center">
              <p className="font-title text-title-lg text-on-surface">No products yet</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">This store hasn't published any products.</p>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {products.map((block) => (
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
                      <span className={`font-headline text-title-lg tabular-nums shrink-0 ${block.dark ? 'text-white' : 'text-on-surface'}`}>{block.price === 0 ? 'Free' : `£${block.price}`}</span>
                    </div>
                    <p className={`font-body text-body-sm ${block.dark ? 'text-white/80' : 'text-on-surface-variant'}`}>{block.subtitle}</p>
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
                      <Link to={`/store/${storeHandle}/book${block.type === 'booking' ? `?product=${block.id}` : ''}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>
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
                            <Link to={`/store/${storeHandle}/products/${block.slug}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>
                              <span>{block.price === 0 ? 'Get free' : 'Buy now'}</span>
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </Link>
                          )
                        ) : (
                          <button type="button" onClick={() => onAddToCart(block)} disabled={block.type === 'physical' && Number(block.stock || 0) <= 0} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed">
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
              {(socialLinks.length ? socialLinks : [{ label: 'Website', href: storeUrl, Icon: Globe }, ...(contactEmail ? [{ label: 'Email', href: `mailto:${contactEmail}`, Icon: Mail }] : [])]).slice(0, 6).map(({ Icon, label, href }) => (
                <a key={label} href={href} target={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : '_blank'} rel={href.startsWith('mailto:') || href.startsWith('tel:') ? undefined : 'noreferrer'} aria-label={label} className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:border-primary/30 hover:bg-primary-tint/30 inline-flex items-center justify-center transition-colors"><Icon className="h-4 w-4" aria-hidden="true" /></a>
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
