import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Calendar, Download, ExternalLink, Globe, Mail, ShoppingBag, Sparkles, Star } from 'lucide-react';
import CartDrawer from '../components/store/CartDrawer';
import { addToCart, cartCount, loadCart } from '../store/cartStore';
import { formatMoney } from '../data/storeProducts';
import { Link, useNavigate, useParams } from 'react-router-dom';

const DEFAULT_BLOCKS = [
  { id: 'preview-cv', slug: 'executive-cv-template-pack', type: 'paid-download', title: 'Executive CV Template Pack', subtitle: 'ATS-tested templates built from 400+ senior hires.', price: 29, badge: 'Bestseller', accent: 'from-primary/15 to-coral-tint/60', icon: Download },
  { id: 'preview-playbook', slug: 'hiring-manager-playbook', type: 'paid-download', title: 'Hiring Manager Playbook', subtitle: 'The exact frameworks to ace senior interviews.', price: 39, badge: 'Popular', accent: 'from-coral-tint/80 to-primary-tint/40', icon: Star },
  { id: 'preview-call', type: 'booking', title: '1:1 Coaching Call', subtitle: 'A focused 45-minute session to unblock your next move.', price: 60, badge: 'Limited spots', accent: 'from-primary to-primary-container', icon: Calendar, dark: true, meta: '45 min · Video call' },
  { id: 'preview-free', slug: 'linkedin-profile-checklist', type: 'free-download', title: 'LinkedIn Profile Checklist', subtitle: 'A free checklist to make recruiters find you.', price: 0, badge: 'Free', accent: 'from-surface-container to-primary-tint/30', icon: Download },
];

const TESTIMONIALS = [
  { quote: 'The CV template helped me land 3 interviews in two weeks.', name: 'Amara O.', role: 'Product Manager' },
  { quote: 'Clear, practical, and worth every penny. The coaching call was a game-changer.', name: 'Daniel M.', role: 'Engineering Lead' },
  { quote: 'Finally a store that feels professional and easy to buy from.', name: 'Sophie P.', role: 'Design Lead' },
];

function loadJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}

function initials(name) {
  const parts = (name || 'Kofi Lartey').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'K') + (parts[1]?.[0] || parts[0]?.[1] || 'L')).toUpperCase();
}

function ProductIcon({ block }) {
  const Icon = block.icon || Download;
  return <Icon className={`h-5 w-5 ${block.dark ? 'text-white' : 'text-primary'}`} aria-hidden="true" />;
}

function normalizeImages(b) {
  const list = Array.isArray(b?.images) ? b.images : Array.isArray(b?.product?.images) ? b.product.images : [];
  const normalized = list.map((img) => (typeof img === 'string' ? { url: img } : img)).filter((img) => img && img.url);
  if (!normalized.length && b?.image) normalized.push({ url: b.image });
  if (!normalized.length && b?.product?.image) normalized.push({ url: b.product.image });
  return normalized;
}

function loadCustomBlocks() {
  const raw = loadJson('kl_custom_blocks_v1', []);
  return Array.isArray(raw) ? raw.map((b) => ({
    ...b,
    accent: b.type === 'physical' ? 'from-emerald-50 to-primary-tint/30' : 'from-surface-container to-primary-tint/30',
    badge: b.type === 'physical' ? 'Physical' : (b.badge || 'New'),
    images: normalizeImages(b),
  })) : [];
}

export default function PublicStore() {
  const { handle } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [activeImage, setActiveImage] = useState({});
  const [settings, setSettings] = useState(() => loadJson('kl_settings_store', {}));
  const [activeMap, setActiveMap] = useState(() => loadJson('kl_store_blocks', { 'preview-cv': true, 'preview-playbook': true, 'preview-call': true, 'preview-free': true }));
  const [customBlocks, setCustomBlocks] = useState(() => loadCustomBlocks());

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const items = await loadCart();
        if (mounted) setCartItems(items);
      } catch {
        if (mounted) setCartItems([]);
      } finally {
        if (mounted) setCartLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const name = settings.displayName || 'Kofi Lartey';
  const storeHandle = settings.handle || handle || 'kofi';
  const bio = settings.bio || 'Career coach helping mid-career tech professionals land better roles with confidence.';
  const products = [
    ...DEFAULT_BLOCKS.map((d) => {
      const custom = customBlocks.find((b) => b.id === d.id);
      if (!custom) return d;
      const images = custom.images?.length ? custom.images : (d.images || []);
      return { ...d, ...custom, images, image: custom.image || d.image, price: custom.price ?? d.price, title: custom.title || d.title, subtitle: custom.subtitle || d.subtitle };
    }),
    ...customBlocks.filter((b) => !DEFAULT_BLOCKS.find((d) => d.id === b.id)),
  ].filter((b) => activeMap[b.id] !== false);
  const storePath = `/store/${storeHandle}`;
  const storeUrl = `${window.location.origin}/${storeHandle}`;
  const storeLabel = `kofiLartey.com/${storeHandle}`;
  const shareUrl = storeUrl;

  useEffect(() => { document.title = `${name} | kofiLartey`; }, [name]);

  useEffect(() => {
    const sync = async () => {
      try {
        setCartItems(await loadCart());
      } catch {}
      setSettings(loadJson('kl_settings_store', {}));
      setActiveMap(loadJson('kl_store_blocks', { 'preview-cv': true, 'preview-playbook': true, 'preview-call': true, 'preview-free': true }));
      setCustomBlocks(loadCustomBlocks());
    };
    sync();
    window.addEventListener('kl:cart-updated', sync);
    window.addEventListener('kl:blocks-updated', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => { window.removeEventListener('kl:cart-updated', sync); window.removeEventListener('kl:blocks-updated', sync); window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
  }, []);

  const onAddToCart = (block) => {
    const image = block.images?.[0]?.url || block.image || block.product?.images?.[0]?.url || '';
    addToCart({ id: block.id, title: block.title, price: block.price || 0, subtitle: block.subtitle, image, slug: block.slug || '', type: block.type || 'paid-download', qty: 1, handle: storeHandle });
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
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-headline-md shadow-lg">
                    {initials(name)}
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center shadow-sm">
                    <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex flex-col gap-2 min-w-0">
                  <p className="font-label text-label-md text-primary tracking-wide uppercase">Career Coach & Creator</p>
                  <h1 className="font-display text-[40px] leading-[46px] sm:text-display-lg text-on-surface tracking-tight">
                    {name}
                  </h1>
                  <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                    {bio}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-container transition-colors shadow-md">
                  Explore my resources
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link to={`/store/${storeHandle}/book`} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors">
                  <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                  Book a call
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2" aria-hidden="true">
                    {['AO', 'DM', 'SP', 'HC'].map((t, i) => (
                      <span key={t} className={`w-8 h-8 rounded-full border-2 border-[#FCFAFF] inline-flex items-center justify-center font-label text-[10px] ${i % 2 === 0 ? 'bg-primary-tint text-on-primary-tint' : 'bg-surface-container text-on-surface-variant'}`}>{t}</span>
                    ))}
                  </div>
                  <span className="font-body text-body-sm text-on-surface-variant">Trusted by <span className="font-title text-on-surface">200+</span> professionals</span>
                </div>
                <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                  <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
                  <span className="font-title text-on-surface">4.9</span>
                  <span>average rating</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest/80 backdrop-blur-sm p-6 shadow-[0_20px_60px_-20px_rgba(124,58,237,0.25)]">
                <div className="absolute -top-3 right-6 inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm shadow-md">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Top pick
                </div>
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center">
                      <Download className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Digital product</p>
                      <p className="font-headline text-headline-sm text-on-surface">Executive CV Template Pack</p>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">Land more interviews with ATS-friendly templates trusted by senior candidates.</p>
                  <div className="flex items-end justify-between gap-4 pt-1">
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant">One-time price</p>
                      <p className="font-headline text-headline-lg text-on-surface tabular-nums">£29</p>
                    </div>
                    <Link to={`/store/${storeHandle}/products/executive-cv-template-pack`} className="inline-flex items-center gap-2 rounded-full bg-on-surface text-surface px-5 py-3 font-label text-label-md hover:bg-on-surface/90 transition-colors">
                      Get the pack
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {products.map((block) => (
              <article
                key={block.id}
                id={block.type === 'booking' ? 'booking' : undefined}
                className={`group relative rounded-[24px] border overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(124,58,237,0.30)] ${block.dark ? 'bg-gradient-to-br from-primary to-primary-container border-primary/40 text-on-primary' : 'bg-surface-container-lowest border-outline-variant/70 shadow-sm'}`}
              >
                <div className={`relative h-52 bg-gradient-to-br ${block.accent} overflow-hidden`}>
                  {block.images?.length ? (
                    <>
                      <img src={(block.images[activeImage[block.id] || 0] || block.images[0]).url || (block.images[activeImage[block.id] || 0] || block.images[0])} alt={block.title} className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/0 to-black/10" aria-hidden="true" />
                    </>
                  ) : null}
                  <div className="relative p-5 flex items-start justify-between gap-3">
                    <div className={`w-11 h-11 rounded-2xl inline-flex items-center justify-center ${block.dark ? 'bg-white/15 backdrop-blur-sm' : 'bg-surface-container-lowest/85 shadow-sm border border-white/60'}`}>
                      <ProductIcon block={block} />
                    </div>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-sm ${block.dark ? 'bg-white/15 text-white backdrop-blur-sm' : 'bg-surface-container-lowest/90 text-on-surface border border-outline-variant/50'}`}>
                      {block.badge}
                    </span>
                  </div>
                  {block.images?.length > 1 ? (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur-sm">
                      {block.images.slice(0,6).map((img, i) => (
                        <button key={i} type="button" aria-label={`Show image ${i+1} for ${block.title}`} onClick={() => setActiveImage((m) => ({ ...m, [block.id]: i }))} className={`w-2 h-2 rounded-full ${(activeImage[block.id] || 0) === i ? 'bg-white' : 'bg-white/50'}`} />
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className={`font-headline text-headline-sm ${block.dark ? 'text-white' : 'text-on-surface'}`}>{block.title}</h3>
                      <span className={`font-headline text-title-lg tabular-nums shrink-0 ${block.dark ? 'text-white' : 'text-on-surface'}`}>{block.price === 0 ? 'Free' : `£${block.price}`}</span>
                    </div>
                    <p className={`font-body text-body-sm ${block.dark ? 'text-white/80' : 'text-on-surface-variant'}`}>{block.subtitle}</p>
                    {block.meta ? <p className={`font-label text-label-sm ${block.dark ? 'text-white/75' : 'text-on-surface-variant'}`}>{block.meta}</p> : null}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className={`font-body text-label-sm ${block.dark ? 'text-white/70' : 'text-on-surface-variant'}`}>
                      {block.type === 'booking' ? 'Book instantly' : block.price === 0 ? 'Get it free' : 'Instant access'}
                    </span>
                    {block.type === 'booking' ? (
                      <Link to={`/store/${storeHandle}/book`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>
                        <span>Book now</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    ) : block.type === 'physical' ? (
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => onAddToCart(block)} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors bg-primary text-on-primary hover:bg-primary-container">
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add to cart</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => onAddToCart(block)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-label text-label-md transition-colors border ${block.dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'}`}>
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add</span>
                        </button>
                        {block.slug ? (
                          <Link to={`/store/${storeHandle}/products/${block.slug}`} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors ${block.dark ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>
                            <span>{block.price === 0 ? 'Get free' : 'Buy now'}</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </Link>
                        ) : (
                          <button type="button" onClick={() => onAddToCart(block)} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors bg-primary text-on-primary hover:bg-primary-container">
                            <span>Buy now</span>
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

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <div className="rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 flex flex-col gap-3">
                <p className="font-label text-label-md text-primary uppercase tracking-wide">Why buy here</p>
                <h2 className="font-display text-display-md-mobile text-on-surface tracking-tight">Built to help you get results.</h2>
                <p className="font-body text-body-md text-on-surface-variant">Simple, trusted, and designed for real career progress.</p>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[
                  { icon: Sparkles, title: 'Practical & proven', text: 'Every resource is based on real hiring and coaching experience.' },
                  { icon: Download, title: 'Instant access', text: 'Digital products are delivered immediately after purchase.' },
                  { icon: BadgeCheck, title: 'Trusted by professionals', text: 'Used by job seekers and leaders across tech and business.' },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.title} className="flex flex-col gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="font-title text-title-md text-on-surface">{f.title}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">{f.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
          <div className="flex flex-col gap-2 mb-8">
            <p className="font-label text-label-md text-primary uppercase tracking-wide">Kind words</p>
            <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight">Loved by professionals.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
                <div className="flex gap-1 text-primary" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                </div>
                <blockquote className="font-body text-body-md text-on-surface leading-7">“{t.quote}”</blockquote>
                <figcaption className="flex items-center gap-3 pt-1">
                  <span className="w-9 h-9 rounded-full bg-primary-tint text-on-primary-tint inline-flex items-center justify-center font-label text-label-sm">{initials(t.name)}</span>
                  <div>
                    <p className="font-title text-title-md text-on-surface">{t.name}</p>
                    <p className="font-body text-label-sm text-on-surface-variant">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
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
              <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-white text-primary px-6 py-3 font-label text-label-lg hover:bg-white/90 transition-colors">
                Browse products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 font-label text-label-lg text-white hover:bg-white/15 transition-colors">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {copied ? 'Copied!' : 'Copy store link'}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-lowest/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-7 w-auto" draggable="false" />
              <span className="font-body text-label-sm text-on-surface-variant">by {name}</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">Helping professionals grow with confidence.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="flex items-center gap-2">
              {[{ Icon: Globe, label: 'Website' }, { Icon: Mail, label: 'Email' }].map(({ Icon, label }) => (
                <button key={label} type="button" aria-label={label} className="w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:border-primary/30 hover:bg-primary-tint/30 inline-flex items-center justify-center transition-colors">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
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
        if (list.length === 1 && list[0].slug && list[0].type !== 'free-download' && Number(list[0].price || 0) > 0) {
          navigate(`/store/${storeHandle}/products/${list[0].slug}/checkout`, { state: { fromCart: true } });
          return;
        }
        if (list.length === 1 && (!list[0].slug || list[0].type === 'free-download' || Number(list[0].price || 0) <= 0)) {
          if (list[0].slug && (list[0].type === 'free-download' || Number(list[0].price || 0) <= 0)) {
            navigate(`/store/${storeHandle}/products/${list[0].slug}`);
            return;
          }
          navigate(`/store/${storeHandle}/checkout`, { state: { cartItems: list } });
          return;
        }
        navigate(`/store/${storeHandle}/checkout`, { state: { cartItems: list } });
      }} />
    </div>
  );
}
