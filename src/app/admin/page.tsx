'use client';

import React, { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Upload,
  Plus,
  Trash2,
  Lock,
  Pencil,
  X,
  Printer,
  Search,
  Eye,
} from 'lucide-react';
import { AdminSidebar, AdminTab } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { TablePagination } from './components/TablePagination';
import {
  AdminCoupon,
  AdminCouponsTab,
  AdminReview,
  AdminReviewsTab,
} from './components/AdminCouponsReviews';
import {
  AdminCommerceSettingsCard,
  AdminExtendedCmsSection,
  AdminTranslationsCard,
} from './components/AdminCommerceCms';

const ProductEditorModal = dynamic(
  () => import('./components/ProductEditorModal').then((m) => m.ProductEditorModal),
  { ssr: false }
);
import {
  BLOG_POSTS,
  BlogPost,
  CATEGORIES,
  CategoryItem,
  CommerceConfig,
  CurrencyOption,
  DEFAULT_COMMERCE_CONFIG,
  DEFAULT_FOOTER,
  DEFAULT_POLICIES,
  DEFAULT_SITE_MEDIA,
  LanguageOption,
  PolicyItem,
  ProductItem,
  SiteMediaData,
} from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import {
  downloadBulkExcelTemplate,
  parseBulkProductFile,
} from '@/lib/bulkImportParser';

interface OrderRecord {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: string;
  paymentMethod?: string;
  promoCode?: string;
  discountAmount?: number;
  codFee?: number;
  gstRate?: number;
  taxAmount?: number;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  adminNote?: string;
  refundStatus?: 'none' | 'requested' | 'refunded';
  refundNote?: string;
  orderNote?: string;
  subtotal: number;
  currency: string;
  status: string;
  createdAt: string;
  items: { title: string; size: string; color: string; quantity: number; price: number }[];
}

interface CustomerRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  addresses?: {
    label?: string;
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    isDefault?: boolean;
  }[];
  isDisabled?: boolean;
  adminNote?: string;
  createdAt: string;
}

interface CustomSizeRecord {
  _id: string;
  productId?: string;
  productTitle: string;
  widthFt: number;
  lengthFt: number;
  estimatedPrice: number;
  finalPrice?: number | null;
  leadTime?: string;
  cadUrl?: string;
  adminNote?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  notes: string;
  status?: string;
  createdAt: string;
}

interface ContactInquiry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status?: 'pending' | 'in-review' | 'resolved';
  createdAt: string;
}

interface SubscriberRecord {
  _id: string;
  email: string;
  createdAt: string;
}

const VALID_TABS = new Set<AdminTab>([
  'products',
  'orders',
  'custom',
  'coupons',
  'reviews',
  'taxonomy',
  'customers',
  'inquiries',
  'media',
  'blogs',
  'settings',
]);

function AdminDashboardInner() {
  const searchParams = useSearchParams();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const { refreshStoreSettings, refreshSiteChrome, formatPrice } = useStore();
  const paramTab = searchParams.get('tab') as AdminTab | null;
  const [tab, setTabState] = useState<AdminTab>(
    paramTab && VALID_TABS.has(paramTab) ? paramTab : 'products'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);

  const setTab = (next: AdminTab) => {
    setTabState(next);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/admin?tab=${next}`);
    }
  };
  const [siteMedia, setSiteMedia] = useState<SiteMediaData>(DEFAULT_SITE_MEDIA);
  const [savingMedia, setSavingMedia] = useState(false);
  const [mediaMsg, setMediaMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [taxonomySubTab, setTaxonomySubTab] = useState<'categories' | 'tags' | 'policies'>(
    'categories'
  );
  const [policies, setPolicies] = useState<PolicyItem[]>(DEFAULT_POLICIES);
  const [editingPolicy, setEditingPolicy] = useState<PolicyItem | null>(null);
  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatAlias, setNewCatAlias] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatNavbar, setNewCatNavbar] = useState(true);
  const [newSubParentSlug, setNewSubParentSlug] = useState('');
  const [newSubTitle, setNewSubTitle] = useState('');
  const [newSubSlug, setNewSubSlug] = useState('');
  const [newSubAlias, setNewSubAlias] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [newSubNavbar, setNewSubNavbar] = useState(true);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [blogs, setBlogs] = useState<BlogPost[]>(BLOG_POSTS);
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogTag, setNewBlogTag] = useState('NEWS');
  const [newBlogAuthor, setNewBlogAuthor] = useState('Bhadohi Looms Atelier');
  const [newBlogReadTime, setNewBlogReadTime] = useState('4 min read');
  const [newBlogTakeaways, setNewBlogTakeaways] = useState('');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogImage, setNewBlogImage] = useState('');
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [addBlogDrawerOpen, setAddBlogDrawerOpen] = useState(false);

  // Table pagination states
  const [prodPage, setProdPage] = useState(1);
  const [prodPageSize, setProdPageSize] = useState(10);
  const [ordPage, setOrdPage] = useState(1);
  const [ordPageSize, setOrdPageSize] = useState(10);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [printingOrder, setPrintingOrder] = useState<OrderRecord | null>(null);
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(10);
  const [custPage, setCustPage] = useState(1);
  const [custPageSize, setCustPageSize] = useState(10);
  const [blogPage, setBlogPage] = useState(1);
  const [blogPageSize, setBlogPageSize] = useState(10);
  const [bulkMsg, setBulkMsg] = useState<string | null>(null);
  const [bulkPreviewRows, setBulkPreviewRows] = useState<Record<string, string>[] | null>(null);
  const [bulkPriceCurrency, setBulkPriceCurrency] = useState<'INR' | 'USD'>('INR');
  const [bulkImporting, setBulkImporting] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomSizeRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [featuredPickerSearch, setFeaturedPickerSearch] = useState('');
  const [trendingPickerSearch, setTrendingPickerSearch] = useState('');
  const [mediaCatPage, setMediaCatPage] = useState(1);
  const [mediaCatPageSize, setMediaCatPageSize] = useState(9);
  const [featPickerPage, setFeatPickerPage] = useState(1);
  const [featPickerPageSize, setFeatPickerPageSize] = useState(12);
  const [trendPickerPage, setTrendPickerPage] = useState(1);
  const [trendPickerPageSize, setTrendPickerPageSize] = useState(12);
  const [inqPage, setInqPage] = useState(1);
  const [inqPageSize, setInqPageSize] = useState(10);
  const [subPage, setSubPage] = useState(1);
  const [subPageSize, setSubPageSize] = useState(10);
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [productStockFilter, setProductStockFilter] = useState<'all' | 'in' | 'out' | 'low'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [customSearch, setCustomSearch] = useState('');
  const [customStatusFilter, setCustomStatusFilter] = useState('all');
  const [customPage, setCustomPage] = useState(1);
  const [customPageSize, setCustomPageSize] = useState(10);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [commerceConfig, setCommerceConfig] = useState<CommerceConfig>(DEFAULT_COMMERCE_CONFIG);
  const [customTranslations, setCustomTranslations] = useState<Record<string, Record<string, string>>>({});
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [customerAdminNoteDraft, setCustomerAdminNoteDraft] = useState('');
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [orderFulfillDraft, setOrderFulfillDraft] = useState({
    courierName: '',
    trackingNumber: '',
    trackingUrl: '',
    adminNote: '',
    refundStatus: 'none' as 'none' | 'requested' | 'refunded',
    refundNote: '',
  });
  const [savingOrderFulfill, setSavingOrderFulfill] = useState(false);
  const [orderFulfillMsg, setOrderFulfillMsg] = useState<string | null>(null);
  const [customQuoteDrafts, setCustomQuoteDrafts] = useState<
    Record<string, { finalPriceInr: string; leadTime: string; cadUrl: string; adminNote: string }>
  >({});
  const [savingCustomId, setSavingCustomId] = useState<string | null>(null);
  const [currencies, setCurrencies] = useState<CurrencyOption[]>([]);
  const [languages, setLanguages] = useState<LanguageOption[]>([]);
  const [newLangCode, setNewLangCode] = useState('');
  const [newLangLabel, setNewLangLabel] = useState('');
  const [newCurrCode, setNewCurrCode] = useState('');
  const [newCurrLabel, setNewCurrLabel] = useState('');
  const [newCurrSymbol, setNewCurrSymbol] = useState('');
  const [newCurrRate, setNewCurrRate] = useState('');
  const [fxLastSyncedAt, setFxLastSyncedAt] = useState<string | null>(null);
  const [fxSource, setFxSource] = useState('');
  const [syncingFx, setSyncingFx] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedOrder) {
      setOrderFulfillDraft({
        courierName: selectedOrder.courierName || '',
        trackingNumber: selectedOrder.trackingNumber || '',
        trackingUrl: selectedOrder.trackingUrl || '',
        adminNote: selectedOrder.adminNote || '',
        refundStatus: (selectedOrder.refundStatus as 'none' | 'requested' | 'refunded') || 'none',
        refundNote: selectedOrder.refundNote || '',
      });
      setOrderFulfillMsg(null);
    }
  }, [selectedOrder]);

  useEffect(() => {
    if (selectedCustomer) {
      setCustomerAdminNoteDraft(selectedCustomer.adminNote || '');
    }
  }, [selectedCustomer]);

  // New Product Form
  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('wool-rugs');
  const [price, setPrice] = useState(480);
  const [material, setMaterial] = useState('Wool');
  const [weave, setWeave] = useState('Hand-Knotted');
  const [room, setRoom] = useState('Living Room');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [flatLayImage, setFlatLayImage] = useState('');
  const [macroImage, setMacroImage] = useState('');
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const loadData = async () => {
    const [pRes, oRes, catRes, sRes, uRes, mRes, bRes, inqRes, csRes, cpnRes, revRes] =
      await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/orders'),
        fetch('/api/admin/categories'),
        fetch('/api/settings'),
        fetch('/api/admin/customers'),
        fetch('/api/media'),
        fetch('/api/admin/blogs'),
        fetch('/api/admin/inquiries'),
        fetch('/api/custom-size'),
        fetch('/api/coupons'),
        fetch('/api/reviews?all=1'),
      ]);
    if (pRes.ok) {
      const pData = await pRes.json();
      setProducts(pData.products || []);
    }
    if (oRes.ok) {
      const oData = await oRes.json();
      setOrders(oData.orders || []);
    }
    if (catRes.ok) {
      const catData = await catRes.json();
      if (Array.isArray(catData.categories) && catData.categories.length > 0) {
        setCategories(catData.categories);
      }
    }
    if (sRes.ok) {
      const sData = await sRes.json();
      setCurrencies(sData.currencies || []);
      setLanguages(sData.languages || []);
      setTags(sData.tags || []);
      setFxLastSyncedAt(sData.fxLastSyncedAt || null);
      setFxSource(sData.fxSource || '');
      if (sData.commerceConfig) {
        setCommerceConfig({ ...DEFAULT_COMMERCE_CONFIG, ...sData.commerceConfig });
      }
      if (sData.customTranslations && typeof sData.customTranslations === 'object') {
        setCustomTranslations(sData.customTranslations);
      }
      if (Array.isArray(sData.policies) && sData.policies.length > 0) {
        setPolicies(sData.policies);
      }
    }
    if (uRes.ok) {
      const uData = await uRes.json();
      setCustomers(uData.customers || []);
    }
    if (mRes.ok) {
      const mData = await mRes.json();
      if (mData.media) setSiteMedia(mData.media);
    }
    if (bRes.ok) {
      const bData = await bRes.json();
      if (Array.isArray(bData.blogs) && bData.blogs.length > 0) {
        setBlogs(bData.blogs);
      }
    }
    if (inqRes.ok) {
      const inqData = await inqRes.json();
      setContacts(inqData.contacts || []);
      setSubscribers(inqData.subscribers || []);
    }
    if (csRes.ok) {
      const csData = await csRes.json();
      setCustomRequests(csData.requests || []);
    }
    if (cpnRes.ok) {
      const cpnData = await cpnRes.json();
      setCoupons(cpnData.coupons || []);
    }
    if (revRes.ok) {
      const revData = await revRes.json();
      setReviews(revData.reviews || []);
    }
  };

  useEffect(() => {
    fetch('/api/admin/auth')
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setAuthChecked(true);
        if (d.authenticated) loadData();
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
      loadData();
    } else {
      setAuthError('Invalid admin password');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setPassword('');
  };

  const uploadToCloudinary = async (
    file: File,
    setter: (url: string) => void,
    fieldKey: string
  ) => {
    setUploadingField(fieldKey);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'carpet-haven');
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        setter(data.url);
      } else {
        setMediaMsg(`Upload failed: ${data.error || 'Could not upload image'}`);
      }
    } catch {
      setMediaMsg('Upload failed: Network error while uploading image.');
    } finally {
      setUploadingField(null);
    }
  };

  const saveHomepageMedia = async () => {
    setSavingMedia(true);
    setMediaMsg(null);
    try {
      const res = await fetch('/api/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteMedia),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data.media) setSiteMedia(data.media);
        await refreshSiteChrome();
        setMediaMsg('Homepage media saved to MongoDB!');
      } else {
        setMediaMsg(`Failed to save: ${data.error || 'Unknown error'}`);
      }
    } catch {
      setMediaMsg('Failed to save: Network error.');
    } finally {
      setSavingMedia(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const cat = CATEGORIES.find((c) => c.slug === categorySlug);
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category: cat?.title || 'Wool Carpet',
          categorySlug,
          price: Number(price),
          material,
          weave,
          room,
          description,
          image,
          flatLayImage: flatLayImage || image,
          macroImage: macroImage || image,
        }),
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        setImage('');
        setFlatLayImage('');
        setMacroImage('');
        setAddDrawerOpen(false);
        await loadData();
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleStock = async (prod: ProductItem) => {
    await fetch(`/api/admin/products/${prod.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inStock: !prod.inStock }),
    });
    await loadData();
  };

  const updateStockQty = async (prod: ProductItem, nextQty: number) => {
    const qty = Math.max(0, Math.round(nextQty));
    await fetch(`/api/admin/products/${prod.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stockQty: qty, inStock: qty > 0 }),
    });
    await loadData();
  };

  const updatePrice = async (prod: ProductItem, newPrice: number) => {
    await fetch(`/api/admin/products/${prod.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: newPrice }),
    });
    await loadData();
  };

  const deleteProduct = async (id: string) => {
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    await loadData();
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    setSelectedOrder((prev) => (prev && prev._id === orderId ? { ...prev, status } : prev));
    await loadData();
  };

  const saveOrderFulfillment = async (orderId: string) => {
    setSavingOrderFulfill(true);
    setOrderFulfillMsg(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          ...orderFulfillDraft,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.order) setSelectedOrder(data.order);
        setOrderFulfillMsg('Tracking, notes & refund details saved!');
        await loadData();
      } else {
        setOrderFulfillMsg('Failed to save fulfillment details.');
      }
    } finally {
      setSavingOrderFulfill(false);
    }
  };

  const updateCustomSizeStatus = async (requestId: string, status: string) => {
    const res = await fetch('/api/custom-size', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, status }),
    });
    if (res.ok) {
      setCustomRequests((prev) =>
        prev.map((item) => (item._id === requestId ? { ...item, status } : item))
      );
    }
  };

  const saveCustomQuoteDetails = async (reqItem: CustomSizeRecord) => {
    const draft = customQuoteDrafts[reqItem._id];
    if (!draft) return;
    setSavingCustomId(reqItem._id);
    try {
      const inrNum = draft.finalPriceInr.trim() ? Number(draft.finalPriceInr) : null;
      const finalPriceUsd =
        inrNum !== null && Number.isFinite(inrNum) && inrNum >= 0
          ? Number((inrNum / inrRate).toFixed(4))
          : null;
      const res = await fetch('/api/custom-size', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: reqItem._id,
          finalPrice: finalPriceUsd,
          leadTime: draft.leadTime,
          cadUrl: draft.cadUrl,
          adminNote: draft.adminNote,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.request) {
          setCustomRequests((prev) =>
            prev.map((item) => (item._id === reqItem._id ? { ...item, ...data.request } : item))
          );
        }
      }
    } finally {
      setSavingCustomId(null);
    }
  };

  const updateCustomerRecord = async (
    id: string,
    payload: { isDisabled?: boolean; adminNote?: string }
  ) => {
    setSavingCustomer(true);
    try {
      const res = await fetch('/api/admin/customers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.customer) {
          setCustomers((prev) =>
            prev.map((c) => (c._id === id ? { ...c, ...data.customer } : c))
          );
          setSelectedCustomer((prev) =>
            prev && prev._id === id ? { ...prev, ...data.customer } : prev
          );
        }
      }
    } finally {
      setSavingCustomer(false);
    }
  };

  const deleteCustomSize = async (requestId: string) => {
    const res = await fetch(`/api/custom-size?id=${encodeURIComponent(requestId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCustomRequests((prev) => prev.filter((item) => item._id !== requestId));
    }
  };

  const mutateSettings = async (payload: Record<string, unknown>) => {
    setSettingsError(null);
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSettingsError(data.error || 'Failed to update settings');
      return false;
    }
    if (Array.isArray(data.currencies)) setCurrencies(data.currencies);
    if (Array.isArray(data.languages)) setLanguages(data.languages);
    if (data.commerceConfig) {
      setCommerceConfig({ ...DEFAULT_COMMERCE_CONFIG, ...data.commerceConfig });
    }
    if (data.customTranslations && typeof data.customTranslations === 'object') {
      setCustomTranslations(data.customTranslations);
    }
    if ('fxLastSyncedAt' in data) setFxLastSyncedAt(data.fxLastSyncedAt || null);
    if ('fxSource' in data) setFxSource(data.fxSource || '');
    await refreshStoreSettings();
    return true;
  };

  if (!authChecked) {
    return <div className="p-16 text-center">Checking admin session...</div>;
  }

  if (!authenticated) {
    return (
      <div className="admin-shell max-w-md mx-4 sm:mx-auto my-12 sm:my-20 bg-white border border-cardBorder p-5 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <Lock size={20} className="text-accent" />
          <h1 className="text-2xl font-bold text-brandText">Admin Dashboard Login</h1>
        </div>
        <p className="text-sm text-brandMuted mb-5 leading-relaxed">
          Enter your admin password to manage carpets, Cloudinary photos, and MongoDB orders.
        </p>
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <input
            type="password"
            required
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-2.5 border border-frameBorder text-sm"
          />
          {authError && <p className="text-xs text-red-700">{authError}</p>}
          <button type="submit" className="btn-primary w-full">
            Sign In to Admin
          </button>
        </form>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    if (productCategoryFilter !== 'all') {
      const childSlugs = categories
        .filter((c) => c.parentSlug === productCategoryFilter)
        .map((c) => c.slug);
      const allSlugs = [p.categorySlug, ...(p.categorySlugs || [])];
      const matchesCat =
        allSlugs.includes(productCategoryFilter) ||
        allSlugs.some((s) => childSlugs.includes(s));
      if (!matchesCat) return false;
    }
    if (productStockFilter === 'in' && !p.inStock) return false;
    if (productStockFilter === 'out' && p.inStock) return false;
    if (
      productStockFilter === 'low' &&
      (!p.inStock || (p.stockQty ?? 15) > (p.lowStockThreshold ?? 3))
    ) {
      return false;
    }
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.material || '').toLowerCase().includes(q) ||
      (p.weave || '').toLowerCase().includes(q) ||
      (p.tags || []).some((t) => t.toLowerCase().includes(q)) ||
      p.size.toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((ord) => {
    if (orderStatusFilter !== 'all' && ord.status !== orderStatusFilter) return false;
    if (!orderSearch.trim()) return true;
    const q = orderSearch.toLowerCase();
    return (
      ord._id.toLowerCase().includes(q) ||
      ord.customerName.toLowerCase().includes(q) ||
      ord.customerEmail.toLowerCase().includes(q) ||
      (ord.customerPhone || '').toLowerCase().includes(q)
    );
  });

  const filteredCustomRequests = customRequests.filter((req) => {
    const currentStatus = (req.status || 'pending').toLowerCase();
    if (customStatusFilter !== 'all' && currentStatus !== customStatusFilter) return false;
    if (!customSearch.trim()) return true;
    const q = customSearch.toLowerCase();
    return (
      req.productTitle.toLowerCase().includes(q) ||
      req.customerName.toLowerCase().includes(q) ||
      req.customerEmail.toLowerCase().includes(q) ||
      (req.customerPhone || '').toLowerCase().includes(q) ||
      (req.notes || '').toLowerCase().includes(q)
    );
  });

  const filteredCustomers = customers.filter((cust) => {
    if (!customerSearch.trim()) return true;
    const q = customerSearch.toLowerCase();
    return (
      cust.name.toLowerCase().includes(q) ||
      cust.email.toLowerCase().includes(q) ||
      (cust.phone || '').toLowerCase().includes(q)
    );
  });

  const productTitleById = new Map<string, string>(products.map((p) => [p.id, p.title]));

  const inrRate = currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84;
  const inStockCount = products.filter((p) => p.inStock).length;
  const outStockCount = products.length - inStockCount;
  const avgPrice =
    products.length > 0
      ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
      : 0;
  const pendingOrdersCount = orders.filter((o) => o.status === 'confirmed').length;
  const shippingOrdersCount = orders.filter((o) => o.status === 'shipped').length;
  const grossSalesInr = Math.round(
    orders.reduce((sum, o) => {
      const ordRate = currencies.find((c) => c.code === o.currency)?.rateFromUsd || inrRate;
      return sum + ((o.subtotal || 0) / ordRate) * inrRate;
    }, 0)
  );

  return (
    <div className="admin-shell min-h-screen bg-pageBg text-brandText">
      <div className={printingOrder ? 'print:hidden' : ''}>
        <AdminSidebar
          tab={tab}
          setTab={setTab}
          mobileSidebarOpen={mobileSidebarOpen}
          setMobileSidebarOpen={setMobileSidebarOpen}
          productsCount={products.length}
          ordersCount={orders.length}
          customCount={customRequests.length}
          couponsCount={coupons.length}
          reviewsCount={reviews.length}
          customersCount={customers.length}
          inquiriesCount={contacts.length + subscribers.length}
          onLogout={handleLogout}
        />

        <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminHeader
          tab={tab}
          setMobileSidebarOpen={setMobileSidebarOpen}
          onOpenAddCarpet={() => setAddDrawerOpen(true)}
          onOpenAddBlog={() => setAddBlogDrawerOpen(true)}
        />

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
        {tab === 'products' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Carpets</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{products.length}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">In Stock</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-green-700">{inStockCount}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Out of Stock</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-red-700">{outStockCount}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Avg Base Price</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">
                ₹{Math.round(avgPrice * inrRate).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Orders</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{orders.length}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Action Needed</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-accent">{pendingOrdersCount}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">In Transit</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{shippingOrdersCount}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Gross Sales (INR Eq.)</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">
                ₹{grossSalesInr.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        )}

      {tab === 'products' && (
        <div>
          {/* Bulk Import Toolbar */}
          <div className="bg-white border border-cardBorder p-3.5 mb-4 flex items-center justify-between gap-3 flex-wrap text-xs">
            <span className="text-brandMuted">
              Bulk manage catalog via Excel (.xlsx) or CSV (sizes as 4×6 ft:20400|5×8 ft:34000, colors separated by |)
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={downloadBulkExcelTemplate}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                Download Excel Template
              </button>
              <button
                type="button"
                onClick={() => {
                  const template = [
                    'title,categorySlug,categorySlugs,tags,price,compareAtPrice,priceCurrency,size,sizes,psft,material,weave,texture,pileThickness,room,colors,inStock,vendor,image,flatLayImage,macroImage,gallery,highlights,description,careInstructions,shippingDetails,additionalInfo',
                    '"Royal Bhadohi Wool Rug",modern-rugs,"modern-rugs|ombre-rugs|living-room-rugs|hand-tufted-rugs|wool-rugs","Modern|Hand Tufted|Wool|Living Room",20400,"",INR,"4×6 ft","4×6 ft:20400|5×8 ft:34000|6×9 ft:45900|8×10 ft:68000|9×12 ft:91800",850,"NZ Wool",Hand-Tufted,Soft,8/12mm,"Living Room","Brown|Beige",true,"Bhadohi Looms","","","","","Customized|Easy Maintenance|Free Delivery","Hand-tufted pure wool carpet.","Vacuum gently weekly with a brush attachment.","Delivered insured across India in 4-6 business days.","Country of Origin: India | Net Quantity: 1 N"',
                  ].join('\n');
                  const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'bhadohi-looms-products-template.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                Download CSV Template
              </button>
              <button
                type="button"
                onClick={() => {
                  const header = [
                    'id',
                    'title',
                    'categorySlug',
                    'categorySlugs',
                    'tags',
                    'price',
                    'compareAtPrice',
                    'priceCurrency',
                    'size',
                    'sizes',
                    'psft',
                    'material',
                    'weave',
                    'texture',
                    'pileThickness',
                    'room',
                    'colors',
                    'inStock',
                    'stockQty',
                    'lowStockThreshold',
                    'vendor',
                    'image',
                    'flatLayImage',
                    'macroImage',
                    'gallery',
                    'highlights',
                    'description',
                    'careInstructions',
                    'shippingDetails',
                    'additionalInfo',
                  ];
                  const csvEsc = (v: unknown) => {
                    const s = String(v ?? '');
                    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
                  };
                  const lines = filteredProducts.map((p) => {
                    const inrPrice = Math.round(p.price * inrRate);
                    const inrCompare = p.compareAtPrice
                      ? Math.round(p.compareAtPrice * inrRate)
                      : '';
                    const sizeStr = (p.sizes || [])
                      .map((s) => `${s.label}:${Math.round(s.price * inrRate)}`)
                      .join('|');
                    return [
                      p.id,
                      p.title,
                      p.categorySlug,
                      (p.categorySlugs || [p.categorySlug]).join('|'),
                      (p.tags || []).join('|'),
                      inrPrice,
                      inrCompare,
                      'INR',
                      p.size,
                      sizeStr,
                      p.psft || '',
                      p.material || '',
                      p.weave || '',
                      p.texture || '',
                      p.pileThickness || '',
                      p.room || '',
                      (p.colors || []).join('|'),
                      p.inStock ? 'true' : 'false',
                      p.stockQty ?? 15,
                      p.lowStockThreshold ?? 3,
                      p.vendor || 'Bhadohi Looms',
                      p.image || '',
                      p.flatLayImage || '',
                      p.macroImage || '',
                      (p.gallery || []).join('|'),
                      (p.highlights || []).join('|'),
                      Array.isArray(p.description) ? p.description.join('\n') : p.description || '',
                      p.careInstructions || '',
                      p.shippingDetails || '',
                      p.additionalInfo || '',
                    ]
                      .map(csvEsc)
                      .join(',');
                  });
                  const blob = new Blob([[header.join(','), ...lines].join('\n')], {
                    type: 'text/csv;charset=utf-8;',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `bhadohi-looms-catalog-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                Export Catalog CSV
              </button>
              <label className="btn-dark py-1.5 px-3 text-xs cursor-pointer">
                <Upload size={13} /> Bulk Import Excel / CSV
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setBulkMsg(null);
                    try {
                      const { rows: productsPayload, detectedCurrency } =
                        await parseBulkProductFile(file);
                      if (productsPayload.length === 0) {
                        setBulkMsg('File must have a header row and at least one product row.');
                        e.target.value = '';
                        return;
                      }
                      setBulkPriceCurrency(detectedCurrency);
                      setBulkPreviewRows(productsPayload);
                    } catch (err) {
                      setBulkMsg(
                        err instanceof Error ? err.message : 'Failed to parse uploaded file.'
                      );
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
          {bulkMsg && (
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 mb-4">
              {bulkMsg}
            </p>
          )}
          {/* Products Table */}
          <div className="bg-white border border-cardBorder overflow-x-auto">
            <div className="p-3.5 border-b border-cardBorder flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 border border-frameBorder px-2.5 py-1.5 w-full sm:w-72">
                <Search size={14} className="text-brandMuted" />
                <input
                  type="text"
                  placeholder="Search carpet, material, weave, size..."
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value);
                    setProdPage(1);
                  }}
                  className="text-xs outline-none flex-1"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={productCategoryFilter}
                  onChange={(e) => {
                    setProductCategoryFilter(e.target.value);
                    setProdPage(1);
                  }}
                  className="p-1.5 border border-frameBorder text-xs"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.title}
                    </option>
                  ))}
                </select>
                <select
                  value={productStockFilter}
                  onChange={(e) => {
                    setProductStockFilter(e.target.value as 'all' | 'in' | 'out' | 'low');
                    setProdPage(1);
                  }}
                  className="p-1.5 border border-frameBorder text-xs"
                >
                  <option value="all">All Stock Status</option>
                  <option value="in">In Stock</option>
                  <option value="low">Low Stock Alerts</option>
                  <option value="out">Out Of Stock</option>
                </select>
                {(productSearch || productCategoryFilter !== 'all' || productStockFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setProductSearch('');
                      setProductCategoryFilter('all');
                      setProductStockFilter('all');
                      setProdPage(1);
                    }}
                    className="btn-outline py-1.5 px-2.5 text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <table className="w-full min-w-[680px] table-fixed text-left text-xs">
              <thead className="bg-pageBg border-b border-cardBorder">
                <tr>
                  <th className="p-3 w-[36%]">Carpet</th>
                  <th className="p-3 w-[24%]">Category / Material</th>
                  <th className="p-3 w-[14%]">Price</th>
                  <th className="p-3 w-[14%]">Stock</th>
                  <th className="p-3 w-[12%]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-brandMuted">
                      No carpets match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredProducts
                    .slice((prodPage - 1) * prodPageSize, prodPage * prodPageSize)
                    .map((p) => (
                  <tr key={p.id} className="border-b border-[#f0ece6]">
                    <td className="p-3 flex items-center gap-2.5">
                      <img src={p.image} alt={p.title} className="w-10 h-12 object-cover" />
                      <div>
                        <strong className="block">{p.title}</strong>
                        <span className="text-brandMuted">{p.size}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      {p.category}
                      <span className="block text-brandMuted">
                        {p.material || 'Wool'} &bull; {p.weave || 'Hand-Knotted'}
                      </span>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        defaultValue={Math.round(p.price * 100) / 100}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v && v !== p.price) updatePrice(p, v);
                        }}
                        className="w-20 p-1 border border-frameBorder"
                      />
                      <span className="block text-[11px] text-brandMuted mt-0.5">
                        {formatPrice(p.price)}
                        {p.sizes && p.sizes.length > 1 ? ` (${p.sizes.length} sizes)` : ''}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-col items-start gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStock(p)}
                          className={`px-2 py-0.5 text-[11px] font-semibold rounded-[2px] ${
                            p.inStock
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Out Of Stock'}
                        </button>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Stock count for ${p.title}`}
                            defaultValue={p.stockQty ?? 15}
                            onBlur={(e) => {
                              const nextVal = Math.max(0, Number(e.target.value) || 0);
                              if (nextVal !== (p.stockQty ?? 15)) {
                                updateStockQty(p, nextVal);
                              }
                            }}
                            className="w-14 px-1.5 py-0.5 border border-frameBorder text-[11px]"
                          />
                          <span className="text-[10px] text-brandMuted">qty</span>
                        </div>
                        {p.inStock && (p.stockQty ?? 15) <= (p.lowStockThreshold ?? 3) && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded-[2px]">
                            Low Stock
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="text-brandMuted hover:text-accent"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          className="text-brandMuted hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                    ))
                )}
              </tbody>
            </table>
            <TablePagination
              total={filteredProducts.length}
              page={prodPage}
              pageSize={prodPageSize}
              onPageChange={setProdPage}
              onPageSizeChange={setProdPageSize}
            />
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-cardBorder overflow-x-auto">
          <div className="p-4 border-b border-cardBorder flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 border border-frameBorder px-2.5 py-1.5 w-full sm:w-72">
              <Search size={14} className="text-brandMuted" />
              <input
                type="text"
                placeholder="Search order #, customer, phone..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="text-xs outline-none flex-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="p-2 border border-frameBorder text-xs bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">confirmed</option>
                <option value="weaving">weaving</option>
                <option value="shipped">shipped</option>
                <option value="delivered">delivered</option>
                <option value="cancelled">cancelled</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  const rows = [
                    ['OrderID', 'Customer', 'Email', 'Phone', 'Status', 'Currency', 'Subtotal', 'Date'],
                    ...filteredOrders.map((o) => [
                      o._id,
                      o.customerName,
                      o.customerEmail,
                      o.customerPhone || '',
                      o.status,
                      o.currency,
                      String(o.subtotal),
                      new Date(o.createdAt).toISOString(),
                    ]),
                  ];
                  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `bhadohi-looms-orders-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="btn-outline py-2 px-3 text-xs"
              >
                Export CSV
              </button>
            </div>
          </div>
          {filteredOrders.length === 0 ? (
            <p className="p-8 text-center text-brandMuted">No matching orders found.</p>
          ) : (
            <table className="w-full min-w-[740px] table-fixed text-left text-sm">
              <thead className="bg-pageBg border-b border-cardBorder">
                <tr>
                  <th className="p-3 w-[13%]">Order ID</th>
                  <th className="p-3 w-[25%]">Customer</th>
                  <th className="p-3 w-[22%]">Items</th>
                  <th className="p-3 w-[15%]">Total</th>
                  <th className="p-3 w-[14%]">Status</th>
                  <th className="p-3 w-[11%] text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders
                  .slice((ordPage - 1) * ordPageSize, ordPage * ordPageSize)
                  .map((ord) => {
                    const totalQty = ord.items.reduce((sum, it) => sum + (it.quantity || 1), 0);
                    const firstItem = ord.items[0];
                    return (
                      <tr
                        key={ord._id}
                        className="border-b border-[#f0ece6] hover:bg-pageBg/40 transition-colors"
                      >
                        <td className="p-3 font-mono font-semibold text-brandText">
                          #{ord._id.slice(-8)}
                          <span className="block font-sans text-xs font-normal text-brandMuted">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-3">
                          <strong className="block truncate text-brandText">{ord.customerName}</strong>
                          <span className="block truncate text-xs text-brandMuted">
                            {ord.customerPhone || ord.customerEmail}
                          </span>
                        </td>
                        <td className="p-3 text-brandMuted">
                          <span className="font-semibold text-brandText">
                            {totalQty} {totalQty === 1 ? 'item' : 'items'}
                          </span>
                          {firstItem && (
                            <span className="block truncate text-xs text-brandMuted">
                              {firstItem.title}
                              {ord.items.length > 1 ? ` +${ord.items.length - 1} more` : ''}
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-brandText">
                          {ord.currency} {ord.subtotal.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3">
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord._id, e.target.value)}
                            className="p-1.5 border border-frameBorder bg-white text-xs sm:text-[13px]"
                          >
                            <option value="confirmed">confirmed</option>
                            <option value="weaving">weaving</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="inline-flex items-center gap-1.5 border border-frameBorder bg-white px-3 py-1.5 text-xs font-semibold text-brandText hover:border-accent hover:text-accent transition-colors"
                            title="View full order details"
                          >
                            <Eye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          )}
          <TablePagination
            total={filteredOrders.length}
            page={ordPage}
            pageSize={ordPageSize}
            onPageChange={setOrdPage}
            onPageSizeChange={setOrdPageSize}
          />
        </div>
      )}

      {tab === 'taxonomy' && (
        <div className="flex flex-col gap-6">
          {/* Sub-tabs */}
          <div className="flex flex-wrap gap-2 border-b border-cardBorder pb-3">
            <button
              type="button"
              onClick={() => setTaxonomySubTab('categories')}
              className={`px-4 py-2 text-xs font-bold border ${
                taxonomySubTab === 'categories'
                  ? 'bg-headerBg text-white border-headerBg'
                  : 'bg-white border-frameBorder'
              }`}
            >
              CATEGORIES ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => setTaxonomySubTab('tags')}
              className={`px-4 py-2 text-xs font-bold border ${
                taxonomySubTab === 'tags'
                  ? 'bg-headerBg text-white border-headerBg'
                  : 'bg-white border-frameBorder'
              }`}
            >
              BADGES &amp; TAGS ({tags.length})
            </button>
            <button
              type="button"
              onClick={() => setTaxonomySubTab('policies')}
              className={`px-4 py-2 text-xs font-bold border ${
                taxonomySubTab === 'policies'
                  ? 'bg-headerBg text-white border-headerBg'
                  : 'bg-white border-frameBorder'
              }`}
            >
              POLICIES MENU ({policies.length})
            </button>
          </div>

          {taxonomySubTab === 'categories' && (
            <div className="flex flex-col gap-6">
              {/* Create Main Category & Sub-Category Forms */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Add Main Category Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/admin/categories', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: newCatTitle,
                        slug: newCatSlug,
                        navbarAlias: newCatAlias,
                        description: newCatDesc,
                        showInNavbar: newCatNavbar,
                        parentSlug: '',
                      }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      setCategories((prev) => [data.category, ...prev]);
                      setNewCatTitle('');
                      setNewCatSlug('');
                      setNewCatAlias('');
                      setNewCatDesc('');
                      setNewCatNavbar(true);
                    }
                  }}
                  className="bg-white border border-cardBorder p-5 flex flex-col gap-3"
                >
                  <div className="border-b border-cardBorder pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                      Level 1
                    </span>
                    <h2 className="text-base font-bold text-brandText">Add Main Category</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Category Name (e.g. Persian Silk)"
                      value={newCatTitle}
                      onChange={(e) => setNewCatTitle(e.target.value)}
                      className="p-2 border border-frameBorder text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Slug ID (optional)"
                      value={newCatSlug}
                      onChange={(e) => setNewCatSlug(e.target.value)}
                      className="p-2 border border-frameBorder text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Navbar Nickname / Alias"
                      value={newCatAlias}
                      onChange={(e) => setNewCatAlias(e.target.value)}
                      className="p-2 border border-frameBorder text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Short Description"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      className="p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 mt-auto">
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCatNavbar}
                        onChange={(e) => setNewCatNavbar(e.target.checked)}
                      />
                      <span>Show in Shop All Mega-Menu</span>
                    </label>
                    <button type="submit" className="btn-primary py-2 px-5 text-xs">
                      ADD MAIN
                    </button>
                  </div>
                </form>

                {/* Add Sub-Category Form */}
                {(() => {
                  const mainCats = categories.filter((c) => !c.parentSlug);
                  const selectedParent = newSubParentSlug || mainCats[0]?.slug || '';
                  return (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!selectedParent) return;
                        const res = await fetch('/api/admin/categories', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            title: newSubTitle,
                            slug: newSubSlug,
                            navbarAlias: newSubAlias,
                            description: newSubDesc,
                            showInNavbar: newSubNavbar,
                            showOnHome: false,
                            parentSlug: selectedParent,
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setCategories((prev) => [...prev, data.category]);
                          setNewSubTitle('');
                          setNewSubSlug('');
                          setNewSubAlias('');
                          setNewSubDesc('');
                          setNewSubNavbar(true);
                        }
                      }}
                      className="bg-white border border-cardBorder p-5 flex flex-col gap-3"
                    >
                      <div className="border-b border-cardBorder pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                          Level 2
                        </span>
                        <h2 className="text-base font-bold text-brandText">Add Sub-Category</h2>
                      </div>
                      <div>
                        <select
                          required
                          value={selectedParent}
                          onChange={(e) => setNewSubParentSlug(e.target.value)}
                          className="w-full p-2 border border-frameBorder text-xs bg-white font-semibold"
                        >
                          {mainCats.length === 0 ? (
                            <option value="">Create a Main Category first</option>
                          ) : (
                            mainCats.map((mc) => (
                              <option key={mc.id} value={mc.slug}>
                                Parent: {mc.title}
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Sub-Category Name (e.g. Merino Wool)"
                          value={newSubTitle}
                          onChange={(e) => setNewSubTitle(e.target.value)}
                          className="p-2 border border-frameBorder text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Slug ID (optional)"
                          value={newSubSlug}
                          onChange={(e) => setNewSubSlug(e.target.value)}
                          className="p-2 border border-frameBorder text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Navbar Alias (optional)"
                          value={newSubAlias}
                          onChange={(e) => setNewSubAlias(e.target.value)}
                          className="p-2 border border-frameBorder text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Short Description"
                          value={newSubDesc}
                          onChange={(e) => setNewSubDesc(e.target.value)}
                          className="p-2 border border-frameBorder text-xs"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 mt-auto">
                        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newSubNavbar}
                            onChange={(e) => setNewSubNavbar(e.target.checked)}
                          />
                          <span>Show under Parent in Shop Menu</span>
                        </label>
                        <button
                          type="submit"
                          disabled={mainCats.length === 0}
                          className="btn-dark py-2 px-5 text-xs"
                        >
                          ADD SUB-CATEGORY
                        </button>
                      </div>
                    </form>
                  );
                })()}
              </div>

              {/* Categories & Sub-Categories Tree */}
              {(() => {
                const mainCats = categories.filter((c) => !c.parentSlug);
                const mainSlugs = new Set(mainCats.map((c) => c.slug));
                const orphanSubs = categories.filter(
                  (c) => c.parentSlug && !mainSlugs.has(c.parentSlug)
                );

                const renderCategoryRow = (cat: CategoryItem, isSub: boolean) => {
                  const isNavbar = cat.showInNavbar !== false;
                  const subChildren = isSub
                    ? []
                    : categories.filter((s) => s.parentSlug === cat.slug);
                  return (
                    <div key={cat.id}>
                      <div
                        className={`p-4 flex items-center justify-between gap-4 flex-wrap text-xs ${
                          isSub ? 'pl-8 sm:pl-12 bg-pageBg/40 border-t border-[#f0ece6]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isSub && (
                            <span className="text-accent font-bold text-sm shrink-0">↳</span>
                          )}
                          <img
                            src={cat.image}
                            alt={cat.title}
                            className="w-10 h-10 object-cover border border-cardBorder shrink-0 bg-pageBg"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-sm">{cat.title}</strong>
                              <span
                                className={`text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                                  isSub
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-pageBg text-accent border-cardBorder'
                                }`}
                              >
                                {isSub ? 'Sub-Category' : `Main • ${subChildren.length} sub`}
                              </span>
                              {cat.navbarAlias && (
                                <span className="text-[11px] bg-pageBg border border-cardBorder px-2 py-0.5">
                                  Nav: {cat.navbarAlias}
                                </span>
                              )}
                              <span className="text-brandMuted font-mono">/{cat.slug}</span>
                            </div>
                            {cat.description && (
                              <p className="text-brandMuted mt-0.5">{cat.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch('/api/admin/categories', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: cat.id, showInNavbar: !isNavbar }),
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setCategories((prev) =>
                                  prev.map((c) => (c.id === cat.id ? data.category : c))
                                );
                              }
                            }}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-[2px] ${
                              isNavbar
                                ? 'bg-green-100 text-green-800'
                                : 'bg-neutral-200 text-neutral-700'
                            }`}
                          >
                            {isNavbar ? 'IN SHOP MENU' : 'HIDDEN'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCategory(cat)}
                            className="text-brandMuted hover:text-accent"
                            title="Edit category"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch(
                                `/api/admin/categories?id=${encodeURIComponent(cat.id)}`,
                                { method: 'DELETE' }
                              );
                              if (res.ok) {
                                setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                              }
                            }}
                            className="text-brandMuted hover:text-red-700"
                            title="Delete category"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      {subChildren.map((sub) => renderCategoryRow(sub, true))}
                    </div>
                  );
                };

                return (
                  <div className="bg-white border border-cardBorder divide-y divide-[#f0ece6]">
                    {mainCats
                      .slice((catPage - 1) * catPageSize, catPage * catPageSize)
                      .map((cat) => renderCategoryRow(cat, false))}
                    {orphanSubs.map((sub) => renderCategoryRow(sub, true))}
                    <TablePagination
                      total={mainCats.length}
                      page={catPage}
                      pageSize={catPageSize}
                      onPageChange={setCatPage}
                      onPageSizeChange={setCatPageSize}
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {taxonomySubTab === 'tags' && (
            <div className="bg-white border border-cardBorder p-6 max-w-2xl">
              <h2 className="text-base font-bold mb-4">Product Badges &amp; Tags ({tags.length})</h2>
              <div className="flex flex-wrap gap-2 mb-5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 bg-pageBg border border-cardBorder px-3 py-1.5 text-xs font-semibold"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch('/api/settings', {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ action: 'delete_tag', tag }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setTags(data.tags || []);
                        }
                      }}
                      className="text-brandMuted hover:text-red-700"
                      title="Delete tag"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/settings', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'add_tag', tag: newTag }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setTags(data.tags || []);
                    setNewTag('');
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  placeholder="New Tag (e.g. Hand-Tufted)"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="flex-1 min-w-0 p-2 border border-frameBorder text-xs"
                />
                <button type="submit" className="btn-primary py-2 px-4 text-xs shrink-0">
                  Add Tag
                </button>
              </form>
            </div>
          )}

          {taxonomySubTab === 'policies' && (
            <div className="bg-white border border-cardBorder divide-y divide-[#f0ece6]">
              {policies.map((pol) => (
                <div
                  key={pol.slug}
                  className="p-4 flex items-center justify-between gap-4 flex-wrap text-xs"
                >
                  <div>
                    <strong className="text-sm">{pol.label}</strong>
                    <span className="text-brandMuted font-mono ml-2">/pages/{pol.slug}</span>
                    {pol.subtitle && (
                      <p className="text-[11px] text-brandMuted mt-0.5 line-clamp-1 max-w-xl">
                        {pol.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/pages/${pol.slug}`}
                      target="_blank"
                      className="btn-outline py-1 px-2.5 text-[11px]"
                    >
                      View Live ↗
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch('/api/settings', {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'update_policy',
                            slug: pol.slug,
                            enabled: !pol.enabled,
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setPolicies(data.policies || []);
                          refreshStoreSettings();
                        }
                      }}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-[2px] ${
                        pol.enabled
                          ? 'bg-green-100 text-green-800'
                          : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {pol.enabled ? 'ACTIVE' : 'HIDDEN'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPolicy(pol)}
                      className="btn-primary py-1 px-3 text-[11px]"
                      title="Edit full policy page"
                    >
                      <Pencil size={12} /> Edit Page
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {editingPolicy && (
            <div
              className="fixed inset-0 bg-black/50 z-50 flex justify-end"
              onClick={() => setEditingPolicy(null)}
            >
              <form
                onClick={(e) => e.stopPropagation()}
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/settings', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      action: 'update_policy',
                      slug: editingPolicy.slug,
                      label: editingPolicy.label,
                      eyebrow: editingPolicy.eyebrow || '',
                      title: editingPolicy.title,
                      subtitle: editingPolicy.subtitle || '',
                      content: editingPolicy.content,
                      enabled: editingPolicy.enabled,
                      highlights: editingPolicy.highlights || [],
                      sectionHeading: editingPolicy.sectionHeading || '',
                      sectionItems: editingPolicy.sectionItems || [],
                      faqItems: editingPolicy.faqItems || [],
                    }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setPolicies(data.policies || []);
                    refreshStoreSettings();
                    setEditingPolicy(null);
                  }
                }}
                className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl border-l border-cardBorder p-4 sm:p-6 flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
                  <div>
                    <h3 className="text-base font-bold">
                      Edit Policy Page: /pages/{editingPolicy.slug}
                    </h3>
                    <p className="text-[11px] text-brandMuted">
                      Every section updated here reflects immediately on{' '}
                      <Link
                        href={`/pages/${editingPolicy.slug}`}
                        target="_blank"
                        className="text-accent underline"
                      >
                        /pages/{editingPolicy.slug}
                      </Link>
                      .
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingPolicy(null)}
                    className="p-1 text-brandMuted hover:text-brandText"
                    aria-label="Close drawer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Header Banner Fields */}
                <div className="border border-cardBorder p-4 flex flex-col gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent">
                    01. Header Banner &amp; Menu Settings
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                        Navbar Menu Label
                      </label>
                      <input
                        type="text"
                        required
                        value={editingPolicy.label}
                        onChange={(e) =>
                          setEditingPolicy({ ...editingPolicy, label: e.target.value })
                        }
                        className="w-full p-2 border border-frameBorder text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                        Header Eyebrow Tagline
                      </label>
                      <input
                        type="text"
                        value={editingPolicy.eyebrow || ''}
                        onChange={(e) =>
                          setEditingPolicy({ ...editingPolicy, eyebrow: e.target.value })
                        }
                        className="w-full p-2 border border-frameBorder text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Page Main Heading (H1)
                    </label>
                    <input
                      type="text"
                      required
                      value={editingPolicy.title}
                      onChange={(e) =>
                        setEditingPolicy({ ...editingPolicy, title: e.target.value })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Header Subtitle
                    </label>
                    <input
                      type="text"
                      value={editingPolicy.subtitle || ''}
                      onChange={(e) =>
                        setEditingPolicy({ ...editingPolicy, subtitle: e.target.value })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPolicy.enabled}
                      onChange={(e) =>
                        setEditingPolicy({ ...editingPolicy, enabled: e.target.checked })
                      }
                    />
                    <span>Visible in Store Footer &amp; Checkout Links</span>
                  </label>
                </div>

                {/* 3 Highlight Cards */}
                <div className="border border-cardBorder p-4 flex flex-col gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent">
                    02. Key Highlight Cards ({(editingPolicy.highlights || []).length})
                  </span>
                  <div className="grid grid-cols-1 gap-3">
                    {(editingPolicy.highlights || []).map((hl, hIdx) => (
                      <div
                        key={hIdx}
                        className="border border-cardBorder bg-pageBg/40 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                      >
                        <div>
                          <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                            Card {hIdx + 1} Title
                          </label>
                          <input
                            type="text"
                            value={hl.title}
                            onChange={(e) => {
                              const next = [...(editingPolicy.highlights || [])];
                              next[hIdx] = { ...hl, title: e.target.value };
                              setEditingPolicy({ ...editingPolicy, highlights: next });
                            }}
                            className="w-full p-1.5 border border-frameBorder text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                            Card {hIdx + 1} Description
                          </label>
                          <input
                            type="text"
                            value={hl.desc}
                            onChange={(e) => {
                              const next = [...(editingPolicy.highlights || [])];
                              next[hIdx] = { ...hl, desc: e.target.value };
                              setEditingPolicy({ ...editingPolicy, highlights: next });
                            }}
                            className="w-full p-1.5 border border-frameBorder text-xs bg-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {editingPolicy.slug === 'faqs' ? (
                  /* FAQs Editor */
                  <div className="border border-cardBorder p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-accent">
                        03. FAQ Questions &amp; Answers ({(editingPolicy.faqItems || []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPolicy({
                            ...editingPolicy,
                            faqItems: [
                              ...(editingPolicy.faqItems || []),
                              {
                                category: 'Delivery & Trial',
                                q: 'New Question',
                                a: 'Detailed answer shown inside the FAQ accordion.',
                              },
                            ],
                          })
                        }
                        className="btn-outline py-1 px-2.5 text-[11px]"
                      >
                        <Plus size={12} /> Add FAQ
                      </button>
                    </div>
                    <div className="flex flex-col gap-3">
                      {(editingPolicy.faqItems || []).map((faq, fIdx) => (
                        <div
                          key={fIdx}
                          className="border border-cardBorder bg-pageBg/40 p-3 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              placeholder="Category (e.g. Delivery & Trial)"
                              value={faq.category}
                              onChange={(e) => {
                                const next = [...(editingPolicy.faqItems || [])];
                                next[fIdx] = { ...faq, category: e.target.value };
                                setEditingPolicy({ ...editingPolicy, faqItems: next });
                              }}
                              className="p-1.5 border border-frameBorder text-xs bg-white flex-1 min-w-0"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingPolicy({
                                  ...editingPolicy,
                                  faqItems: (editingPolicy.faqItems || []).filter(
                                    (_, i) => i !== fIdx
                                  ),
                                })
                              }
                              className="text-xs text-red-700 hover:underline px-2"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Question"
                            value={faq.q}
                            onChange={(e) => {
                              const next = [...(editingPolicy.faqItems || [])];
                              next[fIdx] = { ...faq, q: e.target.value };
                              setEditingPolicy({ ...editingPolicy, faqItems: next });
                            }}
                            className="p-1.5 border border-frameBorder text-xs font-semibold bg-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Answer"
                            value={faq.a}
                            onChange={(e) => {
                              const next = [...(editingPolicy.faqItems || [])];
                              next[fIdx] = { ...faq, a: e.target.value };
                              setEditingPolicy({ ...editingPolicy, faqItems: next });
                            }}
                            className="p-1.5 border border-frameBorder text-xs bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Document Policy Body + Checklist Items */
                  <>
                    <div className="border border-cardBorder p-4 flex flex-col gap-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-accent">
                        03. Policy Overview Paragraphs
                      </span>
                      <label className="block text-[11px] text-brandMuted">
                        Separate paragraphs with a blank line.
                      </label>
                      <textarea
                        rows={5}
                        value={editingPolicy.content}
                        onChange={(e) =>
                          setEditingPolicy({ ...editingPolicy, content: e.target.value })
                        }
                        className="w-full p-2 border border-frameBorder text-xs"
                      />
                    </div>

                    <div className="border border-cardBorder p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-accent">
                          04. Structured Section Rows ({(editingPolicy.sectionItems || []).length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPolicy({
                              ...editingPolicy,
                              sectionItems: [
                                ...(editingPolicy.sectionItems || []),
                                { label: 'New Point', detail: 'Describe policy terms clearly.' },
                              ],
                            })
                          }
                          className="btn-outline py-1 px-2.5 text-[11px]"
                        >
                          <Plus size={12} /> Add Row
                        </button>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={editingPolicy.sectionHeading || ''}
                          onChange={(e) =>
                            setEditingPolicy({ ...editingPolicy, sectionHeading: e.target.value })
                          }
                          className="w-full p-2 border border-frameBorder text-xs"
                        />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        {(editingPolicy.sectionItems || []).map((row, rIdx) => (
                          <div
                            key={rIdx}
                            className="border border-cardBorder bg-pageBg/40 p-3 flex flex-col gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Row Title (e.g. Ready-to-Ship Rugs)"
                                value={row.label}
                                onChange={(e) => {
                                  const next = [...(editingPolicy.sectionItems || [])];
                                  next[rIdx] = { ...row, label: e.target.value };
                                  setEditingPolicy({ ...editingPolicy, sectionItems: next });
                                }}
                                className="flex-1 min-w-0 p-1.5 border border-frameBorder text-xs font-semibold bg-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingPolicy({
                                    ...editingPolicy,
                                    sectionItems: (editingPolicy.sectionItems || []).filter(
                                      (_, i) => i !== rIdx
                                    ),
                                  })
                                }
                                className="text-xs text-red-700 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Detailed explanation..."
                              value={row.detail}
                              onChange={(e) => {
                                const next = [...(editingPolicy.sectionItems || [])];
                                next[rIdx] = { ...row, detail: e.target.value };
                                setEditingPolicy({ ...editingPolicy, sectionItems: next });
                              }}
                              className="p-1.5 border border-frameBorder text-xs bg-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="sticky bottom-0 bg-white pt-3 border-t border-cardBorder flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPolicy(null)}
                    className="btn-outline py-2 px-4 text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary py-2 px-6 text-xs">
                    Save Policy Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {editingCategory && (
            <div
              className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-5"
              onClick={() => setEditingCategory(null)}
            >
              <form
                onClick={(e) => e.stopPropagation()}
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/categories', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      id: editingCategory.id,
                      title: editingCategory.title,
                      slug: editingCategory.slug,
                      image: editingCategory.image,
                      navbarAlias: editingCategory.navbarAlias || '',
                      description: editingCategory.description || '',
                      showInNavbar: editingCategory.showInNavbar !== false,
                      parentSlug: editingCategory.parentSlug || '',
                    }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setCategories((prev) =>
                      prev.map((c) => (c.id === editingCategory.id ? data.category : c))
                    );
                    setEditingCategory(null);
                  }
                }}
                className="bg-white max-w-md w-full p-6 relative flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="absolute top-4 right-4"
                >
                  <X size={18} />
                </button>
                <h3 className="text-base font-bold">
                  {editingCategory.parentSlug ? 'Edit Sub-Category' : 'Edit Category'}
                </h3>
                <div>
                  <label className="block mb-1">Parent Category (optional)</label>
                  <select
                    value={editingCategory.parentSlug || ''}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, parentSlug: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs bg-white"
                  >
                    <option value="">None (Main Category)</option>
                    {categories
                      .filter((c) => !c.parentSlug && c.id !== editingCategory.id)
                      .map((mc) => (
                        <option key={mc.id} value={mc.slug}>
                          Under: {mc.title}
                        </option>
                      ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={editingCategory.title}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, title: e.target.value })
                  }
                  className="p-2 border border-frameBorder text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Slug"
                  value={editingCategory.slug}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, slug: e.target.value })
                  }
                  className="p-2 border border-frameBorder text-xs"
                />
                <input
                  type="text"
                  placeholder="Navbar Nickname / Alias"
                  value={editingCategory.navbarAlias || ''}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, navbarAlias: e.target.value })
                  }
                  className="p-2 border border-frameBorder text-xs"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={editingCategory.description || ''}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, description: e.target.value })
                  }
                  className="p-2 border border-frameBorder text-xs"
                />
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-16 h-16 bg-pageBg border border-cardBorder overflow-hidden shrink-0">
                    <img
                      src={editingCategory.image}
                      alt={editingCategory.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs text-accent cursor-pointer underline">
                    <Upload size={13} />{' '}
                    {uploadingField === 'edit-cat-img' ? 'Uploading...' : 'Replace Category Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadToCloudinary(
                            f,
                            (url) =>
                              setEditingCategory((prev) =>
                                prev ? { ...prev, image: url } : null
                              ),
                            'edit-cat-img'
                          );
                        }
                      }}
                    />
                  </label>
                </div>
                <button type="submit" className="btn-primary text-xs">
                  Save Category
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === 'customers' && (
        <div className="space-y-4">
          <div className="bg-white border border-cardBorder p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 border border-frameBorder px-2.5 py-1.5 w-full sm:w-80">
              <Search size={14} className="text-brandMuted" />
              <input
                type="text"
                placeholder="Search customer by name, email, phone..."
                value={customerSearch}
                onChange={(e) => {
                  setCustomerSearch(e.target.value);
                  setCustPage(1);
                }}
                className="text-xs outline-none flex-1"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const esc = (v: unknown) => {
                  const s = String(v ?? '');
                  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
                };
                const rows = filteredCustomers.map((c) => {
                  const orderCount = orders.filter(
                    (o) => o.customerEmail.toLowerCase() === c.email.toLowerCase()
                  ).length;
                  return [
                    c.name,
                    c.email,
                    c.phone || '',
                    c.addresses?.length || 0,
                    orderCount,
                    c.isDisabled ? 'Disabled' : 'Active',
                    new Date(c.createdAt).toISOString().slice(0, 10),
                  ]
                    .map(esc)
                    .join(',');
                });
                const csv = ['name,email,phone,addresses,orders,status,joined', ...rows].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `bhadohi-looms-customers-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="btn-outline py-1.5 px-3 text-xs"
            >
              Export Customers CSV
            </button>
          </div>

          <div className="bg-white border border-cardBorder overflow-x-auto">
            {filteredCustomers.length === 0 ? (
              <p className="p-8 text-center text-brandMuted">No matching customers found.</p>
            ) : (
              <table className="w-full min-w-[760px] table-fixed text-left text-xs">
                <thead className="bg-pageBg border-b border-cardBorder">
                  <tr>
                    <th className="p-3 w-[20%]">Name</th>
                    <th className="p-3 w-[26%]">Email</th>
                    <th className="p-3 w-[14%]">Phone</th>
                    <th className="p-3 w-[10%]">Orders</th>
                    <th className="p-3 w-[12%]">Status</th>
                    <th className="p-3 w-[18%] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers
                    .slice((custPage - 1) * custPageSize, custPage * custPageSize)
                    .map((cust) => {
                      const orderCount = orders.filter(
                        (o) => o.customerEmail.toLowerCase() === cust.email.toLowerCase()
                      ).length;
                      return (
                        <tr key={cust._id} className="border-b border-[#f0ece6]">
                          <td className="p-3 font-bold">
                            {cust.name}
                            <span className="block text-[10px] font-normal text-brandMuted">
                              Joined {new Date(cust.createdAt).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="p-3 break-all">{cust.email}</td>
                          <td className="p-3 text-brandMuted">{cust.phone || '—'}</td>
                          <td className="p-3 font-semibold">{orderCount}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-[2px] ${
                                cust.isDisabled
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {cust.isDisabled ? 'Disabled' : 'Active'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedCustomer(cust)}
                                className="btn-outline py-1 px-2 text-[11px]"
                              >
                                <Eye size={12} /> Inspect
                              </button>
                              <button
                                type="button"
                                disabled={savingCustomer}
                                onClick={() =>
                                  updateCustomerRecord(cust._id, {
                                    isDisabled: !cust.isDisabled,
                                  })
                                }
                                className={`py-1 px-2 text-[11px] font-semibold border rounded-[2px] ${
                                  cust.isDisabled
                                    ? 'border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                                    : 'border-red-300 text-red-700 hover:bg-red-50'
                                }`}
                              >
                                {cust.isDisabled ? 'Enable' : 'Disable'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}
            <TablePagination
              total={filteredCustomers.length}
              page={custPage}
              pageSize={custPageSize}
              onPageChange={setCustPage}
              onPageSizeChange={setCustPageSize}
            />
          </div>

          {selectedCustomer && (
            <div
              className="fixed inset-0 bg-black/50 z-50 flex justify-end"
              onClick={() => setSelectedCustomer(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full max-w-lg h-full overflow-y-auto p-6 shadow-2xl border-l border-cardBorder space-y-5 text-xs"
              >
                <div className="flex items-start justify-between border-b border-cardBorder pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                      Customer Inspector
                    </span>
                    <h3 className="text-lg font-bold text-brandText mt-0.5">
                      {selectedCustomer.name}
                    </h3>
                    <p className="text-brandMuted">{selectedCustomer.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="p-1 text-brandMuted hover:text-brandText"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-pageBg border border-cardBorder p-3">
                  <div>
                    <span className="block text-[10px] uppercase text-brandMuted">Phone</span>
                    <strong>{selectedCustomer.phone || '—'}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-brandMuted">Account Status</span>
                    <strong className={selectedCustomer.isDisabled ? 'text-red-700' : 'text-emerald-700'}>
                      {selectedCustomer.isDisabled ? 'Disabled (Login Blocked)' : 'Active'}
                    </strong>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold uppercase text-[11px] text-brandMuted mb-2">
                    Saved Addresses ({selectedCustomer.addresses?.length || 0})
                  </h4>
                  {(selectedCustomer.addresses || []).length === 0 ? (
                    <p className="text-brandMuted">No saved addresses.</p>
                  ) : (
                    <div className="space-y-2">
                      {(selectedCustomer.addresses || []).map((addr, idx) => (
                        <div key={idx} className="border border-cardBorder p-2.5 bg-pageBg/40">
                          <strong>{addr.label || 'Address'}</strong>
                          {addr.isDefault && (
                            <span className="ml-2 text-[10px] text-accent font-bold uppercase">
                              Default
                            </span>
                          )}
                          <p className="text-brandMuted mt-0.5">
                            {[addr.line1, addr.city, addr.state, addr.postalCode, addr.country]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold uppercase text-[11px] text-brandMuted mb-2">
                    Admin Internal Note
                  </h4>
                  <textarea
                    rows={3}
                    value={customerAdminNoteDraft}
                    onChange={(e) => setCustomerAdminNoteDraft(e.target.value)}
                    placeholder="VIP trade buyer notes, delivery preferences..."
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <button
                      type="button"
                      disabled={savingCustomer}
                      onClick={() =>
                        updateCustomerRecord(selectedCustomer._id, {
                          isDisabled: !selectedCustomer.isDisabled,
                        })
                      }
                      className="btn-outline py-1.5 px-3 text-xs"
                    >
                      {selectedCustomer.isDisabled ? 'Re-enable Login' : 'Disable Login'}
                    </button>
                    <button
                      type="button"
                      disabled={savingCustomer}
                      onClick={() =>
                        updateCustomerRecord(selectedCustomer._id, {
                          adminNote: customerAdminNoteDraft,
                        })
                      }
                      className="btn-primary py-1.5 px-4 text-xs"
                    >
                      {savingCustomer ? 'Saving...' : 'Save Note'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'media' && (
        <div className="bg-white border border-cardBorder p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-cardBorder pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-accent block mb-0.5">
                Live Storefront Editor
              </span>
              <h2 className="text-xl font-bold text-brandText">Homepage Media &amp; Section CMS</h2>
              <p className="text-sm text-brandMuted mt-0.5">
                Organized by homepage appearance order — edit hero slides, category strips, showcases, reviews, and footer links.
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                disabled={savingMedia}
                onClick={saveHomepageMedia}
                className="btn-primary py-2 px-4 text-xs"
              >
                {savingMedia ? 'Saving...' : 'Save Homepage Media'}
              </button>
              <button
                type="button"
                disabled={savingMedia}
                onClick={async () => {
                  if (!window.confirm('Reset homepage hero, banners, offer, and copy back to defaults?')) {
                    return;
                  }
                  setSavingMedia(true);
                  setMediaMsg(null);
                  const res = await fetch('/api/media', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'reset' }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setSiteMedia(data.media);
                    await refreshSiteChrome();
                    setMediaMsg('Reset to default media.');
                  } else {
                    setMediaMsg('Failed to reset homepage media.');
                  }
                  setSavingMedia(false);
                }}
                className="btn-outline py-2 px-4 text-xs"
              >
                Reset Defaults
              </button>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark py-2 px-4 text-xs"
              >
                Preview Homepage
              </Link>
            </div>
          </div>

          {mediaMsg && (
            <p
              className={`text-sm border p-3 font-medium ${
                mediaMsg.toLowerCase().includes('failed') || mediaMsg.toLowerCase().includes('error')
                  ? 'text-red-700 bg-red-50 border-red-200'
                  : 'text-green-700 bg-green-50 border-green-200'
              }`}
            >
              {mediaMsg}
            </p>
          )}

          {/* Category Banner A */}
          <div className="bg-pageBg/80 border-l-4 border-accent px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.09em] text-accent">
              Part I — Header, Hero &amp; Category Navigation
            </span>
            <span className="text-xs text-brandMuted">Above-the-fold sections</span>
          </div>

          {/* Announcement Bar */}
          <div className="border border-cardBorder p-5 flex flex-col gap-3">
            <div className="border-b border-cardBorder pb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Section 00
              </span>
              <h3 className="text-base font-bold text-brandText mt-0.5">
                Top Announcement Bar
              </h3>
              <p className="text-xs text-brandMuted mt-0.5">
                Banner message displayed at the very top of the storefront header.
              </p>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                Announcement Message
              </label>
              <input
                type="text"
                placeholder="Express delivery and free returns within 30 days"
                value={siteMedia.announcementText ?? DEFAULT_SITE_MEDIA.announcementText ?? ''}
                onChange={(e) =>
                  setSiteMedia({
                    ...siteMedia,
                    announcementText: e.target.value,
                  })
                }
                className="w-full p-2 border border-frameBorder text-xs"
              />
            </div>
          </div>

          {/* Hero Section (Multi-Slide Slider) */}
          <div className="border border-cardBorder p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  Section 01
                </span>
                <h3 className="text-base font-bold text-brandText mt-0.5">
                  Hero Banner Slider
                </h3>
                <p className="text-xs text-brandMuted mt-0.5">
                  Configure multiple slides. Only the hero photo slides while the matching eyebrow &amp; headline animate smoothly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const currentSlides =
                    siteMedia.heroSlides && siteMedia.heroSlides.length > 0
                      ? siteMedia.heroSlides
                      : [{ id: 'hero-1', ...siteMedia.hero }];
                  setSiteMedia({
                    ...siteMedia,
                    heroSlides: [
                      ...currentSlides,
                      {
                        id: `hero-${Date.now()}`,
                        eyebrow: 'Artisanal Heritage',
                        headline: 'Handcrafted Carpets for Timeless Homes',
                        image: DEFAULT_SITE_MEDIA.hero.image,
                      },
                    ],
                  });
                }}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                <Plus size={13} /> Add Slide
              </button>
            </div>

            {(() => {
              const slidesList =
                siteMedia.heroSlides && siteMedia.heroSlides.length > 0
                  ? siteMedia.heroSlides
                  : [
                      { id: 'hero-1', ...siteMedia.hero },
                      ...(DEFAULT_SITE_MEDIA.heroSlides?.slice(1) || []),
                    ];
              return slidesList.map((slide, sIdx) => (
                <div
                  key={slide.id || sIdx}
                  className="border border-cardBorder bg-pageBg/40 p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brandText">
                      Slide {sIdx + 1}
                    </span>
                    {slidesList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = slidesList.filter((_, i) => i !== sIdx);
                          setSiteMedia({
                            ...siteMedia,
                            heroSlides: next,
                            hero: next[0]
                              ? {
                                  eyebrow: next[0].eyebrow,
                                  headline: next[0].headline,
                                  image: next[0].image,
                                }
                              : siteMedia.hero,
                          });
                        }}
                        className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                        Eyebrow Tagline
                      </label>
                      <input
                        type="text"
                        placeholder="Eyebrow"
                        value={slide.eyebrow}
                        onChange={(e) => {
                          const next = slidesList.map((item, i) =>
                            i === sIdx ? { ...item, eyebrow: e.target.value } : item
                          );
                          setSiteMedia({
                            ...siteMedia,
                            heroSlides: next,
                            hero: sIdx === 0 ? { ...siteMedia.hero, eyebrow: e.target.value } : siteMedia.hero,
                          });
                        }}
                        className="w-full p-2 border border-frameBorder text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                        Main Headline
                      </label>
                      <input
                        type="text"
                        placeholder="Headline"
                        value={slide.headline}
                        onChange={(e) => {
                          const next = slidesList.map((item, i) =>
                            i === sIdx ? { ...item, headline: e.target.value } : item
                          );
                          setSiteMedia({
                            ...siteMedia,
                            heroSlides: next,
                            hero: sIdx === 0 ? { ...siteMedia.hero, headline: e.target.value } : siteMedia.hero,
                          });
                        }}
                        className="w-full p-2 border border-frameBorder text-xs bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="w-40 aspect-[16/10] bg-pageBg border border-cardBorder overflow-hidden shrink-0">
                      <img
                        src={slide.image}
                        alt={`Slide ${sIdx + 1} Preview`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs text-accent cursor-pointer underline">
                      <Upload size={13} />{' '}
                      {uploadingField === `cms-hero-${sIdx}` ? 'Uploading...' : 'Replace Image'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadToCloudinary(
                              f,
                              (url) =>
                                setSiteMedia((prev) => {
                                  const base =
                                    prev.heroSlides && prev.heroSlides.length > 0
                                      ? prev.heroSlides
                                      : slidesList;
                                  const next = base.map((item, i) =>
                                    i === sIdx ? { ...item, image: url } : item
                                  );
                                  return {
                                    ...prev,
                                    heroSlides: next,
                                    hero:
                                      sIdx === 0 ? { ...prev.hero, image: url } : prev.hero,
                                  };
                                }),
                              `cms-hero-${sIdx}`
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              ));
            })()}
          </div>

          {/* Shop By Categories Homepage Strip */}
          <div className="border border-cardBorder p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  Section 01B
                </span>
                <h3 className="text-base font-bold text-brandText mt-0.5">
                  Shop By Categories Strip
                </h3>
                <p className="text-xs text-brandMuted mt-0.5">
                  Customize the section heading and manage the category cards (photo, title, item count, visibility &amp; order) shown right under the hero banner.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('taxonomy')}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                + Add / Delete Categories
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Section Heading Prefix
                </label>
                <input
                  type="text"
                  placeholder="Shop By"
                  value={siteMedia.categorySectionTitle ?? 'Shop By'}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      categorySectionTitle: e.target.value,
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Underlined Accent Word
                </label>
                <input
                  type="text"
                  placeholder="Categories"
                  value={siteMedia.categorySectionHighlight ?? 'Categories'}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      categorySectionHighlight: e.target.value,
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {categories
                .slice(
                  (Math.min(mediaCatPage, Math.max(1, Math.ceil(categories.length / mediaCatPageSize))) - 1) *
                    mediaCatPageSize,
                  Math.min(mediaCatPage, Math.max(1, Math.ceil(categories.length / mediaCatPageSize))) *
                    mediaCatPageSize
                )
                .map((cat, localIdx) => {
                  const curMediaPage = Math.min(
                    mediaCatPage,
                    Math.max(1, Math.ceil(categories.length / mediaCatPageSize))
                  );
                  const cIdx = (curMediaPage - 1) * mediaCatPageSize + localIdx;
                  const isHomeVisible = !cat.parentSlug
                    ? cat.showOnHome !== false
                    : cat.showOnHome === true;
                const updateCategoryField = async (patch: Partial<CategoryItem>) => {
                  const res = await fetch('/api/admin/categories', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: cat.id, ...patch }),
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setCategories((prev) =>
                      prev.map((item) => (item.id === cat.id ? data.category : item))
                    );
                    refreshSiteChrome();
                    setMediaMsg(`Updated "${data.category.title}" on homepage.`);
                  }
                };
                const moveCategory = async (dir: -1 | 1) => {
                  const swapIdx = cIdx + dir;
                  if (swapIdx < 0 || swapIdx >= categories.length) return;
                  const nextList = [...categories];
                  const temp = nextList[cIdx];
                  nextList[cIdx] = nextList[swapIdx];
                  nextList[swapIdx] = temp;
                  const reordered = nextList.map((item, idx) => ({ ...item, homeOrder: idx }));
                  setCategories(reordered);
                  await Promise.all([
                    fetch('/api/admin/categories', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: reordered[cIdx].id, homeOrder: cIdx }),
                    }),
                    fetch('/api/admin/categories', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: reordered[swapIdx].id, homeOrder: swapIdx }),
                    }),
                  ]);
                  await refreshSiteChrome();
                  setMediaMsg('Updated category display order.');
                };

                return (
                  <div
                    key={cat.id}
                    className="border border-cardBorder bg-pageBg/40 p-3 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 bg-white border border-frameBorder overflow-hidden shrink-0">
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <input
                          type="text"
                          defaultValue={cat.title}
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val && val !== cat.title) updateCategoryField({ title: val });
                          }}
                          className="w-full p-1.5 border border-frameBorder text-xs font-semibold bg-white"
                          title="Category Card Title (saves on blur)"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] text-brandMuted shrink-0">Items:</label>
                          <input
                            type="number"
                            min={0}
                            defaultValue={cat.count}
                            onBlur={(e) => {
                              const num = Number(e.target.value);
                              if (!Number.isNaN(num) && num !== cat.count) {
                                updateCategoryField({ count: num });
                              }
                            }}
                            className="w-16 p-1 border border-frameBorder text-xs bg-white"
                          />
                          <span className="text-[10px] font-mono text-brandMuted truncate">
                            /{cat.slug}
                          </span>
                          <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-white border border-cardBorder text-brandMuted shrink-0">
                            {cat.parentSlug ? 'Sub' : 'Group'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-cardBorder/60 flex-wrap">
                      <label className="inline-flex items-center gap-1 text-[11px] text-accent cursor-pointer underline">
                        <Upload size={12} />{' '}
                        {uploadingField === `cms-cat-${cat.id}` ? 'Uploading...' : 'Change Image'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadToCloudinary(
                                f,
                                async (url) => {
                                  await updateCategoryField({ image: url });
                                },
                                `cms-cat-${cat.id}`
                              );
                            }
                          }}
                        />
                      </label>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={cIdx === 0}
                          onClick={() => moveCategory(-1)}
                          className="px-1.5 py-0.5 border border-frameBorder bg-white text-[11px] disabled:opacity-35"
                          title="Move left / earlier"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          disabled={cIdx === categories.length - 1}
                          onClick={() => moveCategory(1)}
                          className="px-1.5 py-0.5 border border-frameBorder bg-white text-[11px] disabled:opacity-35"
                          title="Move right / later"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCategoryField({ showOnHome: !isHomeVisible })}
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-[2px] ${
                            isHomeVisible
                              ? 'bg-green-100 text-green-800'
                              : 'bg-neutral-200 text-neutral-700'
                          }`}
                        >
                          {isHomeVisible ? 'ON HOME' : 'HIDDEN'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <TablePagination
              total={categories.length}
              page={Math.min(mediaCatPage, Math.max(1, Math.ceil(categories.length / mediaCatPageSize)))}
              pageSize={mediaCatPageSize}
              onPageChange={setMediaCatPage}
              onPageSizeChange={setMediaCatPageSize}
            />
          </div>

          {/* Offer Section */}
          <div className="bg-pageBg/80 border-l-4 border-accent px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.09em] text-accent">
              Part II — Promotions, Merchandising &amp; Carousels
            </span>
            <span className="text-xs text-brandMuted">Collections &amp; offers</span>
          </div>

          <div className="border border-cardBorder p-5 flex flex-col gap-3">
            <div className="border-b border-cardBorder pb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Section 02
              </span>
              <h3 className="text-base font-bold text-brandText mt-0.5">
                Limited Time Offer Countdown
              </h3>
              <p className="text-xs text-brandMuted mt-0.5">
                Promotional countdown banner displayed mid-way down the homepage.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Offer Eyebrow
                </label>
                <input
                  type="text"
                  placeholder="Eyebrow"
                  value={siteMedia.offer.eyebrow}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      offer: { ...siteMedia.offer, eyebrow: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Discount Headline
                </label>
                <input
                  type="text"
                  placeholder="Offer Title"
                  value={siteMedia.offer.title}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      offer: { ...siteMedia.offer, title: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Collection Subtitle
                </label>
                <input
                  type="text"
                  placeholder="Subtitle"
                  value={siteMedia.offer.subtitle}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      offer: { ...siteMedia.offer, subtitle: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="w-40 aspect-[16/10] bg-pageBg border border-cardBorder overflow-hidden shrink-0">
                <img
                  src={siteMedia.offer.image}
                  alt="Offer Banner Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-accent cursor-pointer underline">
                <Upload size={13} />{' '}
                {uploadingField === 'cms-offer' ? 'Uploading...' : 'Replace Image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadToCloudinary(
                        f,
                        (url) =>
                          setSiteMedia((prev) => ({
                            ...prev,
                            offer: { ...prev.offer, image: url },
                          })),
                        'cms-offer'
                      );
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* Promo Banners */}
          <div className="border border-cardBorder p-4 flex flex-col gap-3">
            <div className="border-b border-cardBorder pb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Section 03
              </span>
              <h3 className="text-base font-bold text-brandText mt-0.5">
                3-Column Promo Banners
              </h3>
              <p className="text-xs text-brandMuted mt-0.5">
                Three featured collection cards. Choose which category each banner links to.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {siteMedia.promoBanners.map((b, idx) => (
                <div key={b.id} className="border border-cardBorder p-3 flex flex-col gap-2">
                  <span className="text-[11px] font-bold">Banner #{idx + 1}</span>
                  <div>
                    <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      placeholder="Eyebrow"
                      value={b.eyebrow}
                      onChange={(e) => {
                        const next = [...siteMedia.promoBanners];
                        next[idx] = { ...b, eyebrow: e.target.value };
                        setSiteMedia({ ...siteMedia, promoBanners: next });
                      }}
                      className="w-full p-1.5 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                      Card Title
                    </label>
                    <input
                      type="text"
                      placeholder="Title"
                      value={b.title}
                      onChange={(e) => {
                        const next = [...siteMedia.promoBanners];
                        next[idx] = { ...b, title: e.target.value };
                        setSiteMedia({ ...siteMedia, promoBanners: next });
                      }}
                      className="w-full p-1.5 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                      Button Text
                    </label>
                    <input
                      type="text"
                      placeholder="View Collection"
                      value={b.ctaLabel ?? 'View Collection'}
                      onChange={(e) => {
                        const next = [...siteMedia.promoBanners];
                        next[idx] = { ...b, ctaLabel: e.target.value };
                        setSiteMedia({ ...siteMedia, promoBanners: next });
                      }}
                      className="w-full p-1.5 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-brandMuted mb-0.5">
                      Destination Category
                    </label>
                    <select
                      value={b.link}
                      onChange={(e) => {
                        const next = [...siteMedia.promoBanners];
                        next[idx] = { ...b, link: e.target.value };
                        setSiteMedia({ ...siteMedia, promoBanners: next });
                      }}
                      className="w-full p-1.5 border border-frameBorder text-xs bg-white"
                    >
                      <option value="/collections/all">All Carpets (/collections/all)</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={`/collections/${cat.slug}`}>
                          {cat.title} (/collections/{cat.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="aspect-[16/10] w-full bg-pageBg border border-cardBorder overflow-hidden">
                    <img
                      src={b.image}
                      alt={b.title || `Banner ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs text-accent cursor-pointer underline">
                    <Upload size={13} />{' '}
                    {uploadingField === `cms-promo-${idx}` ? 'Uploading...' : 'Replace Image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadToCloudinary(
                            f,
                            (url) =>
                              setSiteMedia((prev) => {
                                const next = [...prev.promoBanners];
                                next[idx] = { ...next[idx], image: url };
                                return { ...prev, promoBanners: next };
                              }),
                            `cms-promo-${idx}`
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Products Showcase CMS */}
          {(() => {
            const feat = siteMedia.featuredSection || DEFAULT_SITE_MEDIA.featuredSection!;
            const selectedTabs = feat.tabSlugs || ['modern-rugs', 'traditional-rugs', 'wool-rugs'];
            const toggleProductFlag = async (
              productId: string,
              field: 'isFeatured' | 'isTrending',
              nextValue: boolean
            ) => {
              const res = await fetch(`/api/admin/products/${productId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [field]: nextValue }),
              });
              if (res.ok) {
                const data = await res.json();
                setProducts((prev) =>
                  prev.map((item) => (item.id === productId ? data.product : item))
                );
                setMediaMsg(
                  `Updated "${data.product.title}" (${field === 'isFeatured' ? 'Featured' : 'Trending'} = ${nextValue ? 'ON' : 'OFF'}).`
                );
              }
            };

            return (
              <div className="border border-cardBorder p-4 flex flex-col gap-4">
                <div className="border-b border-cardBorder pb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                    Section 04
                  </span>
                  <h3 className="text-base font-bold text-brandText mt-0.5">
                    Feature Products Carousel
                  </h3>
                  <p className="text-xs text-brandMuted mt-0.5">
                    Manage the Feature Products heading, category filter tabs, button link, and which carpets appear as Featured.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Eyebrow Tagline
                    </label>
                    <input
                      type="text"
                      value={feat.eyebrow}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          featuredSection: { ...feat, eyebrow: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={feat.title}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          featuredSection: { ...feat, title: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Subtitle Description
                    </label>
                    <input
                      type="text"
                      value={feat.subtitle}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          featuredSection: { ...feat, subtitle: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={feat.ctaLabel}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          featuredSection: { ...feat, ctaLabel: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      CTA Button Destination
                    </label>
                    <select
                      value={feat.ctaLink}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          featuredSection: { ...feat, ctaLink: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs bg-white"
                    >
                      <option value="/collections/all">All Carpets (/collections/all)</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={`/collections/${cat.slug}`}>
                          {cat.title} (/collections/{cat.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-brandMuted mb-1.5">
                    Category Tabs Shown Above Carousel (select 1 or more)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = selectedTabs.includes(cat.slug);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            const nextTabs = active
                              ? selectedTabs.filter((s) => s !== cat.slug)
                              : [...selectedTabs, cat.slug];
                            if (nextTabs.length === 0) return;
                            setSiteMedia({
                              ...siteMedia,
                              featuredSection: { ...feat, tabSlugs: nextTabs },
                            });
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-accent text-white border-accent'
                              : 'bg-white text-brandText border-frameBorder hover:bg-pageBg'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {cat.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(() => {
                  const q = featuredPickerSearch.trim().toLowerCase();
                  const filteredFeat = products.filter(
                    (prod) =>
                      !q ||
                      prod.title.toLowerCase().includes(q) ||
                      prod.category.toLowerCase().includes(q)
                  );
                  const curFeatPage = Math.min(
                    featPickerPage,
                    Math.max(1, Math.ceil(filteredFeat.length / featPickerPageSize))
                  );
                  const pagedFeat = filteredFeat.slice(
                    (curFeatPage - 1) * featPickerPageSize,
                    curFeatPage * featPickerPageSize
                  );
                  return (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold text-brandMuted">
                          Curated Featured Carpets ({products.filter((p) => p.isFeatured).length} active &bull;{' '}
                          {filteredFeat.length} shown)
                        </span>
                        <input
                          type="text"
                          placeholder="Filter carpets..."
                          value={featuredPickerSearch}
                          onChange={(e) => {
                            setFeaturedPickerSearch(e.target.value);
                            setFeatPickerPage(1);
                          }}
                          className="w-full sm:w-56 p-1.5 border border-frameBorder text-xs bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-2">
                        {pagedFeat.map((prod) => (
                          <div
                            key={`feat-${prod.id}`}
                            className="flex items-center justify-between gap-2 p-2 border border-cardBorder bg-pageBg/40 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={prod.image}
                                alt={prod.title}
                                className="w-9 h-10 object-cover shrink-0 bg-white"
                              />
                              <div className="min-w-0">
                                <strong className="block truncate">{prod.title}</strong>
                                <span className="text-[10px] text-brandMuted truncate block">
                                  {prod.category}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                toggleProductFlag(prod.id, 'isFeatured', !prod.isFeatured)
                              }
                              className={`px-2 py-1 text-[10px] font-bold rounded-[2px] shrink-0 ${
                                prod.isFeatured
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-neutral-200 text-neutral-700'
                              }`}
                            >
                              {prod.isFeatured ? 'FEATURED' : 'OFF'}
                            </button>
                          </div>
                        ))}
                      </div>
                      <TablePagination
                        total={filteredFeat.length}
                        page={curFeatPage}
                        pageSize={featPickerPageSize}
                        onPageChange={setFeatPickerPage}
                        onPageSizeChange={setFeatPickerPageSize}
                      />
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* Trending Products Carousel CMS */}
          {(() => {
            const trend = siteMedia.trendingSection || DEFAULT_SITE_MEDIA.trendingSection!;
            const toggleTrending = async (productId: string, nextValue: boolean) => {
              const res = await fetch(`/api/admin/products/${productId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isTrending: nextValue }),
              });
              if (res.ok) {
                const data = await res.json();
                setProducts((prev) =>
                  prev.map((item) => (item.id === productId ? data.product : item))
                );
                setMediaMsg(
                  `Updated "${data.product.title}" (Trending = ${nextValue ? 'ON' : 'OFF'}).`
                );
              }
            };

            return (
              <div className="border border-cardBorder p-4 flex flex-col gap-4">
                <div className="border-b border-cardBorder pb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                    Section 05
                  </span>
                  <h3 className="text-base font-bold text-brandText mt-0.5">
                    Trending / Top-Selling Carpets
                  </h3>
                  <p className="text-xs text-brandMuted mt-0.5">
                    Manage the Trending Carpets heading, subtitle, CTA button, and toggle which carpets appear in the carousel.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Eyebrow Tagline
                    </label>
                    <input
                      type="text"
                      value={trend.eyebrow}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          trendingSection: { ...trend, eyebrow: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={trend.title}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          trendingSection: { ...trend, title: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Subtitle Description
                    </label>
                    <input
                      type="text"
                      value={trend.subtitle}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          trendingSection: { ...trend, subtitle: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={trend.ctaLabel}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          trendingSection: { ...trend, ctaLabel: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      CTA Button Destination
                    </label>
                    <select
                      value={trend.ctaLink}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          trendingSection: { ...trend, ctaLink: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs bg-white"
                    >
                      <option value="/collections/all">All Carpets (/collections/all)</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={`/collections/${cat.slug}`}>
                          {cat.title} (/collections/{cat.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(() => {
                  const q = trendingPickerSearch.trim().toLowerCase();
                  const filteredTrend = products.filter(
                    (prod) =>
                      !q ||
                      prod.title.toLowerCase().includes(q) ||
                      prod.category.toLowerCase().includes(q)
                  );
                  const curTrendPage = Math.min(
                    trendPickerPage,
                    Math.max(1, Math.ceil(filteredTrend.length / trendPickerPageSize))
                  );
                  const pagedTrend = filteredTrend.slice(
                    (curTrendPage - 1) * trendPickerPageSize,
                    curTrendPage * trendPickerPageSize
                  );
                  return (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold text-brandMuted">
                          Trending Products Selection ({products.filter((p) => p.isTrending).length} selected &bull;{' '}
                          {filteredTrend.length} shown)
                        </span>
                        <input
                          type="text"
                          placeholder="Filter carpets..."
                          value={trendingPickerSearch}
                          onChange={(e) => {
                            setTrendingPickerSearch(e.target.value);
                            setTrendPickerPage(1);
                          }}
                          className="w-full sm:w-56 p-1.5 border border-frameBorder text-xs bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-2">
                        {pagedTrend.map((prod) => (
                          <div
                            key={`trend-${prod.id}`}
                            className="flex items-center justify-between gap-2 p-2 border border-cardBorder bg-pageBg/40 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={prod.image}
                                alt={prod.title}
                                className="w-9 h-10 object-cover shrink-0 bg-white"
                              />
                              <div className="min-w-0">
                                <strong className="block truncate">{prod.title}</strong>
                                <span className="text-[10px] text-brandMuted">
                                  ₹{Math.round(prod.price * inrRate).toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleTrending(prod.id, !prod.isTrending)}
                              className={`px-2 py-1 text-[10px] font-bold rounded-[2px] shrink-0 ${
                                prod.isTrending
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-neutral-200 text-neutral-700'
                              }`}
                            >
                              {prod.isTrending ? 'TRENDING' : 'OFF'}
                            </button>
                          </div>
                        ))}
                      </div>
                      <TablePagination
                        total={filteredTrend.length}
                        page={curTrendPage}
                        pageSize={trendPickerPageSize}
                        onPageChange={setTrendPickerPage}
                        onPageSizeChange={setTrendPickerPageSize}
                      />
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* Testimonials CMS */}
          <div className="bg-pageBg/80 border-l-4 border-accent px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.09em] text-accent">
              Part III — Social Proof, Journal &amp; Global Footer
            </span>
            <span className="text-xs text-brandMuted">Reviews, articles &amp; contact</span>
          </div>

          {(() => {
            const testSec =
              siteMedia.testimonialsSection || DEFAULT_SITE_MEDIA.testimonialsSection!;
            const testItems =
              testSec.items && testSec.items.length > 0
                ? testSec.items
                : DEFAULT_SITE_MEDIA.testimonialsSection!.items;

            return (
              <div className="border border-cardBorder p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                      Section 06
                    </span>
                    <h3 className="text-base font-bold text-brandText mt-0.5">
                      Customer Testimonials
                    </h3>
                    <p className="text-xs text-brandMuted mt-0.5">
                      Customize the testimonials section header and customer reviews shown on the homepage.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteMedia({
                        ...siteMedia,
                        testimonialsSection: {
                          ...testSec,
                          items: [
                            ...testItems,
                            {
                              id: `t-${Date.now()}`,
                              name: 'New Customer',
                              role: 'Verified Buyer',
                              rating: 5,
                              quote:
                                'Beautiful weave, true colors, and prompt delivery across India.',
                              avatar: testItems[0]?.avatar || DEFAULT_SITE_MEDIA.hero.image,
                            },
                          ],
                        },
                      })
                    }
                    className="btn-outline py-1.5 px-3 text-xs"
                  >
                    <Plus size={13} /> Add Testimonial
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Eyebrow Tagline
                    </label>
                    <input
                      type="text"
                      value={testSec.eyebrow}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          testimonialsSection: { ...testSec, eyebrow: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={testSec.title}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          testimonialsSection: { ...testSec, title: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Subtitle Description
                    </label>
                    <input
                      type="text"
                      value={testSec.subtitle}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          testimonialsSection: { ...testSec, subtitle: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {testItems.map((item, tIdx) => (
                    <div
                      key={item.id || tIdx}
                      className="border border-cardBorder bg-pageBg/40 p-3 flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold">Review #{tIdx + 1}</span>
                        {testItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSiteMedia({
                                ...siteMedia,
                                testimonialsSection: {
                                  ...testSec,
                                  items: testItems.filter((_, i) => i !== tIdx),
                                },
                              })
                            }
                            className="text-[11px] text-red-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.avatar}
                          alt={item.name}
                          className="w-11 h-11 object-cover rounded-[2px] border border-cardBorder shrink-0 bg-white"
                        />
                        <label className="inline-flex items-center gap-1 text-[11px] text-accent cursor-pointer underline">
                          <Upload size={12} />{' '}
                          {uploadingField === `cms-test-${tIdx}` ? 'Uploading...' : 'Change Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadToCloudinary(
                                  f,
                                  (url) =>
                                    setSiteMedia((prev) => {
                                      const cur =
                                        prev.testimonialsSection ||
                                        DEFAULT_SITE_MEDIA.testimonialsSection!;
                                      const base = cur.items || testItems;
                                      return {
                                        ...prev,
                                        testimonialsSection: {
                                          ...cur,
                                          items: base.map((it, i) =>
                                            i === tIdx ? { ...it, avatar: url } : it
                                          ),
                                        },
                                      };
                                    }),
                                  `cms-test-${tIdx}`
                                );
                              }
                            }}
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Customer Name"
                          value={item.name}
                          onChange={(e) => {
                            const next = testItems.map((it, i) =>
                              i === tIdx ? { ...it, name: e.target.value } : it
                            );
                            setSiteMedia({
                              ...siteMedia,
                              testimonialsSection: { ...testSec, items: next },
                            });
                          }}
                          className="w-full min-w-0 p-1.5 border border-frameBorder text-xs bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Role / City"
                          value={item.role}
                          onChange={(e) => {
                            const next = testItems.map((it, i) =>
                              i === tIdx ? { ...it, role: e.target.value } : it
                            );
                            setSiteMedia({
                              ...siteMedia,
                              testimonialsSection: { ...testSec, items: next },
                            });
                          }}
                          className="w-full min-w-0 p-1.5 border border-frameBorder text-xs bg-white"
                        />
                      </div>

                      <select
                        value={item.rating || 5}
                        onChange={(e) => {
                          const next = testItems.map((it, i) =>
                            i === tIdx ? { ...it, rating: Number(e.target.value) } : it
                          );
                          setSiteMedia({
                            ...siteMedia,
                            testimonialsSection: { ...testSec, items: next },
                          });
                        }}
                        className="p-1.5 border border-frameBorder text-xs bg-white"
                      >
                        <option value={5}>★★★★★ (5 Stars)</option>
                        <option value={4}>★★★★☆ (4 Stars)</option>
                        <option value={3}>★★★☆☆ (3 Stars)</option>
                      </select>

                      <textarea
                        rows={3}
                        placeholder="Customer feedback quote..."
                        value={item.quote}
                        onChange={(e) => {
                          const next = testItems.map((it, i) =>
                            i === tIdx ? { ...it, quote: e.target.value } : it
                          );
                          setSiteMedia({
                            ...siteMedia,
                            testimonialsSection: { ...testSec, items: next },
                          });
                        }}
                        className="p-1.5 border border-frameBorder text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Blogs Homepage Section CMS */}
          {(() => {
            const blogSec = siteMedia.blogsSection || DEFAULT_SITE_MEDIA.blogsSection!;
            return (
              <div className="border border-cardBorder p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                      Section 07
                    </span>
                    <h3 className="text-base font-bold text-brandText mt-0.5">
                      Homepage Blogs &amp; Articles
                    </h3>
                    <p className="text-xs text-brandMuted mt-0.5">
                      Edit the blog showcase heading, how many articles appear on the homepage, or jump directly to edit articles.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('blogs')}
                    className="btn-outline py-1.5 px-3 text-xs"
                  >
                    Manage / Add Blog Articles →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Eyebrow Tagline
                    </label>
                    <input
                      type="text"
                      value={blogSec.eyebrow}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          blogsSection: { ...blogSec, eyebrow: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={blogSec.title}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          blogsSection: { ...blogSec, title: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Articles Shown on Homepage
                    </label>
                    <select
                      value={blogSec.maxCount || 4}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          blogsSection: { ...blogSec, maxCount: Number(e.target.value) },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs bg-white"
                    >
                      <option value={2}>2 Articles</option>
                      <option value={4}>4 Articles (Default Row)</option>
                      <option value={6}>6 Articles</option>
                      <option value={8}>8 Articles (2 Rows)</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                      Subtitle Description
                    </label>
                    <input
                      type="text"
                      value={blogSec.subtitle}
                      onChange={(e) =>
                        setSiteMedia({
                          ...siteMedia,
                          blogsSection: { ...blogSec, subtitle: e.target.value },
                        })
                      }
                      className="w-full p-2 border border-frameBorder text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {blogs.slice(0, blogSec.maxCount || 4).map((post) => (
                    <div
                      key={`cms-blog-${post.id}`}
                      className="border border-cardBorder bg-pageBg/40 p-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-11 h-9 object-cover shrink-0 bg-white"
                        />
                        <div className="min-w-0">
                          <strong className="block truncate">{post.title}</strong>
                          <span className="text-[10px] text-brandMuted">
                            {post.tag} • {post.date}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBlog(post);
                          setTab('blogs');
                        }}
                        className="text-brandMuted hover:text-accent shrink-0 p-1"
                        title="Edit article"
                      >
                        <Pencil size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Footer Section */}
          <div className="border border-cardBorder p-4 flex flex-col gap-3">
            <div className="border-b border-cardBorder pb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Section 08
              </span>
              <h3 className="text-base font-bold text-brandText mt-0.5">
                Footer Content &amp; Contact
              </h3>
              <p className="text-xs text-brandMuted mt-0.5">
                Customize the footer brand bio, support contact info, copyright, and social media links.
              </p>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                Brand Description
              </label>
              <textarea
                rows={2}
                placeholder="Footer brand description..."
                value={siteMedia.footer?.description ?? DEFAULT_FOOTER.description}
                onChange={(e) =>
                  setSiteMedia({
                    ...siteMedia,
                    footer: { ...(siteMedia.footer || DEFAULT_FOOTER), description: e.target.value },
                  })
                }
                className="w-full p-2 border border-frameBorder text-xs"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Support Phone
                </label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={siteMedia.footer?.phone ?? DEFAULT_FOOTER.phone}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      footer: { ...(siteMedia.footer || DEFAULT_FOOTER), phone: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  placeholder="support@carpethaven.in"
                  value={siteMedia.footer?.email ?? DEFAULT_FOOTER.email}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      footer: { ...(siteMedia.footer || DEFAULT_FOOTER), email: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                  Copyright Text
                </label>
                <input
                  type="text"
                  placeholder="© 2026 Bhadohi Looms. All Rights Reserved."
                  value={siteMedia.footer?.copyright ?? DEFAULT_FOOTER.copyright}
                  onChange={(e) =>
                    setSiteMedia({
                      ...siteMedia,
                      footer: { ...(siteMedia.footer || DEFAULT_FOOTER), copyright: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-frameBorder text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                Showroom / Atelier Address (shown in Footer &amp; Contact page)
              </label>
              <input
                type="text"
                placeholder="Carpet City Industrial Estate, Bhadohi, Uttar Pradesh 221401, India"
                value={siteMedia.footer?.address ?? DEFAULT_FOOTER.address}
                onChange={(e) =>
                  setSiteMedia({
                    ...siteMedia,
                    footer: { ...(siteMedia.footer || DEFAULT_FOOTER), address: e.target.value },
                  })
                }
                className="w-full p-2 border border-frameBorder text-xs"
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(
                [
                  { key: 'linkedin', label: 'LinkedIn URL' },
                  { key: 'instagram', label: 'Instagram URL' },
                  { key: 'facebook', label: 'Facebook URL' },
                  { key: 'twitter', label: 'Twitter / X URL' },
                ] as const
              ).map((net) => (
                <div key={net.key}>
                  <label className="block text-[11px] font-semibold text-brandMuted mb-1">
                    {net.label}
                  </label>
                  <input
                    type="text"
                    placeholder={`https://${net.key}.com/...`}
                    value={siteMedia.footer?.[net.key] ?? DEFAULT_FOOTER[net.key]}
                    onChange={(e) =>
                      setSiteMedia({
                        ...siteMedia,
                        footer: {
                          ...(siteMedia.footer || DEFAULT_FOOTER),
                          [net.key]: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <AdminExtendedCmsSection
            siteMedia={siteMedia}
            setSiteMedia={setSiteMedia}
            uploadingField={uploadingField}
            onUploadImage={(file, fieldKey) =>
              new Promise((resolve) => {
                let uploaded = '';
                uploadToCloudinary(
                  file,
                  (url) => {
                    uploaded = url;
                  },
                  fieldKey
                ).then(() => resolve(uploaded || null));
              })
            }
          />

          <button
            type="button"
            disabled={savingMedia}
            onClick={saveHomepageMedia}
            className="btn-primary self-start text-xs"
          >
            {savingMedia ? 'Saving...' : 'Save Homepage Media'}
          </button>
        </div>
      )}

      {tab === 'blogs' && (
        <div>
          {/* Blogs List */}
          <div className="bg-white border border-cardBorder divide-y divide-[#f0ece6]">
            {blogs
              .slice((blogPage - 1) * blogPageSize, blogPage * blogPageSize)
              .map((post) => (
              <div key={post.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-16 h-12 object-cover bg-pageBg shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="bg-headerBg text-white text-[10px] font-bold px-1.5 py-0.5">
                        {post.tag}
                      </span>
                      <span className="text-brandMuted">{post.date}</span>
                    </div>
                    <strong className="block text-sm truncate mt-0.5">{post.title}</strong>
                    <p className="text-brandMuted truncate">{post.excerpt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingBlog(post)}
                    className="text-brandMuted hover:text-accent"
                    title="Edit article"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(
                        `/api/admin/blogs?id=${encodeURIComponent(post.id)}`,
                        { method: 'DELETE' }
                      );
                      if (res.ok) {
                        setBlogs((prev) => prev.filter((b) => b.id !== post.id));
                      }
                    }}
                    className="text-brandMuted hover:text-red-700"
                    title="Delete article"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
            <TablePagination
              total={blogs.length}
              page={blogPage}
              pageSize={blogPageSize}
              onPageChange={setBlogPage}
              onPageSizeChange={setBlogPageSize}
            />
          </div>

          {(editingBlog || addBlogDrawerOpen) && (
            <div
              className="fixed inset-0 bg-black/60 z-50 flex justify-end"
              onClick={() => {
                setEditingBlog(null);
                setAddBlogDrawerOpen(false);
              }}
            >
              <form
                onClick={(e) => e.stopPropagation()}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (editingBlog) {
                    const res = await fetch('/api/admin/blogs', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id: editingBlog.id,
                        title: editingBlog.title,
                        tag: editingBlog.tag,
                        date: editingBlog.date,
                        author: editingBlog.author || 'Bhadohi Looms Atelier',
                        readTime: editingBlog.readTime || '4 min read',
                        keyTakeaways: editingBlog.keyTakeaways || [],
                        excerpt: editingBlog.excerpt,
                        image: editingBlog.image,
                        content: editingBlog.content,
                      }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      setBlogs((prev) =>
                        prev.map((b) => (b.id === editingBlog.id ? data.blog : b))
                      );
                      setEditingBlog(null);
                    }
                  } else {
                    const res = await fetch('/api/admin/blogs', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: newBlogTitle,
                        tag: newBlogTag,
                        author: newBlogAuthor,
                        readTime: newBlogReadTime,
                        keyTakeaways: newBlogTakeaways,
                        excerpt: newBlogExcerpt,
                        content: newBlogContent,
                        image: newBlogImage,
                      }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      setBlogs((prev) => [data.blog, ...prev]);
                      setNewBlogTitle('');
                      setNewBlogAuthor('Bhadohi Looms Atelier');
                      setNewBlogReadTime('4 min read');
                      setNewBlogTakeaways('');
                      setNewBlogExcerpt('');
                      setNewBlogContent('');
                      setNewBlogImage('');
                      setAddBlogDrawerOpen(false);
                    }
                  }
                }}
                className="animate-drawerRight bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl border-l border-cardBorder p-4 sm:p-6 relative flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cardBorder pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                      Journal CMS
                    </span>
                    <h3 className="text-lg font-bold text-brandText">
                      {editingBlog ? 'Edit Article' : 'Publish New Article'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {editingBlog && (
                      <Link
                        href={`/blogs/news/${editingBlog.slug}`}
                        target="_blank"
                        className="btn-outline py-1 px-2.5 text-xs"
                      >
                        View Live ↗
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(null);
                        setAddBlogDrawerOpen(false);
                      }}
                      className="p-1 text-brandMuted hover:text-brandText"
                      aria-label="Close drawer"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="Article Title"
                    value={editingBlog ? editingBlog.title : newBlogTitle}
                    onChange={(e) =>
                      editingBlog
                        ? setEditingBlog({ ...editingBlog, title: e.target.value })
                        : setNewBlogTitle(e.target.value)
                    }
                    className="w-full p-2.5 border border-frameBorder"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block mb-1">Category Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. CARE & MATERIAL"
                      value={editingBlog ? editingBlog.tag : newBlogTag}
                      onChange={(e) =>
                        editingBlog
                          ? setEditingBlog({ ...editingBlog, tag: e.target.value })
                          : setNewBlogTag(e.target.value)
                      }
                      className="w-full p-2 border border-frameBorder uppercase"
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Author Name</label>
                    <input
                      type="text"
                      placeholder="Bhadohi Looms Atelier"
                      value={
                        editingBlog
                          ? editingBlog.author || 'Bhadohi Looms Atelier'
                          : newBlogAuthor
                      }
                      onChange={(e) =>
                        editingBlog
                          ? setEditingBlog({ ...editingBlog, author: e.target.value })
                          : setNewBlogAuthor(e.target.value)
                      }
                      className="w-full p-2 border border-frameBorder"
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Read Time</label>
                    <input
                      type="text"
                      placeholder="4 min read"
                      value={editingBlog ? editingBlog.readTime || '4 min read' : newBlogReadTime}
                      onChange={(e) =>
                        editingBlog
                          ? setEditingBlog({ ...editingBlog, readTime: e.target.value })
                          : setNewBlogReadTime(e.target.value)
                      }
                      className="w-full p-2 border border-frameBorder"
                    />
                  </div>
                </div>

                {editingBlog && (
                  <div>
                    <label className="block mb-1">Publish Date</label>
                    <input
                      type="text"
                      value={editingBlog.date}
                      onChange={(e) =>
                        setEditingBlog({ ...editingBlog, date: e.target.value })
                      }
                      className="w-full p-2 border border-frameBorder"
                    />
                  </div>
                )}

                <div>
                  <label className="block mb-1">Short Excerpt / Lead Summary *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Concise lead summary shown on cards and article top..."
                    value={editingBlog ? editingBlog.excerpt : newBlogExcerpt}
                    onChange={(e) =>
                      editingBlog
                        ? setEditingBlog({ ...editingBlog, excerpt: e.target.value })
                        : setNewBlogExcerpt(e.target.value)
                    }
                    className="w-full p-2.5 border border-frameBorder"
                  />
                </div>

                <div>
                  <label className="block mb-1">
                    Key Takeaways / Highlights (one bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="One takeaway per line..."
                    value={
                      editingBlog
                        ? (editingBlog.keyTakeaways || []).join('\n')
                        : newBlogTakeaways
                    }
                    onChange={(e) =>
                      editingBlog
                        ? setEditingBlog({
                            ...editingBlog,
                            keyTakeaways: e.target.value.split('\n').filter(Boolean),
                          })
                        : setNewBlogTakeaways(e.target.value)
                    }
                    className="w-full p-2.5 border border-frameBorder"
                  />
                </div>

                <div>
                  <label className="block mb-1">
                    Detailed Article Content (start any line with &ldquo;## &rdquo; for a section heading)
                  </label>
                  <textarea
                    rows={8}
                    placeholder={'## Section Heading\nDetailed paragraph explaining craftsmanship, sizing, or care...'}
                    value={editingBlog ? editingBlog.content.join('\n') : newBlogContent}
                    onChange={(e) =>
                      editingBlog
                        ? setEditingBlog({
                            ...editingBlog,
                            content: e.target.value.split('\n').filter(Boolean),
                          })
                        : setNewBlogContent(e.target.value)
                    }
                    className="w-full p-2.5 border border-frameBorder"
                  />
                </div>

                <div className="border border-dashed border-frameBorder p-3.5 bg-pageBg flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Cover Image</span>
                    {uploadingField === 'blog-drawer' && (
                      <span className="text-accent">Uploading...</span>
                    )}
                  </div>
                  {(editingBlog ? editingBlog.image : newBlogImage) && (
                    <img
                      src={editingBlog ? editingBlog.image : newBlogImage}
                      alt="Cover preview"
                      className="w-full aspect-[16/10] object-cover border border-cardBorder"
                    />
                  )}
                  <label className="inline-flex items-center gap-1.5 text-xs text-accent cursor-pointer underline">
                    <Upload size={14} /> Upload to Cloudinary
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadToCloudinary(
                            f,
                            (url) =>
                              editingBlog
                                ? setEditingBlog({ ...editingBlog, image: url })
                                : setNewBlogImage(url),
                            'blog-drawer'
                          );
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="sticky bottom-0 bg-white pt-3 border-t border-cardBorder flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlog(null);
                      setAddBlogDrawerOpen(false);
                    }}
                    className="btn-outline py-2 px-4 text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary py-2 px-6 text-xs">
                    {editingBlog ? 'Save Article Changes' : 'Publish Article'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {settingsError && (
            <p className="lg:col-span-2 text-xs text-red-700 bg-red-50 border border-red-200 p-3">
              {settingsError}
            </p>
          )}

          {/* Languages Management */}
          <div className="bg-white border border-cardBorder p-6">
            <h2 className="text-base font-bold mb-4">Store Languages</h2>
            <div className="flex flex-col gap-2 mb-5">
              {languages.map((lang) => (
                <div
                  key={lang.code}
                  className="flex items-center justify-between border border-cardBorder px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{lang.code}</strong> — {lang.label}
                  </span>
                  <button
                    type="button"
                    disabled={languages.length <= 1}
                    onClick={() => mutateSettings({ action: 'delete_language', code: lang.code })}
                    className="text-brandMuted hover:text-red-700 disabled:opacity-30"
                    title="Delete language"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await mutateSettings({
                  action: 'add_language',
                  code: newLangCode,
                  label: newLangLabel,
                });
                if (ok) {
                  setNewLangCode('');
                  setNewLangLabel('');
                }
              }}
              className="flex flex-wrap sm:flex-nowrap gap-2"
            >
              <input
                type="text"
                required
                placeholder="Code (e.g. FR)"
                value={newLangCode}
                onChange={(e) => setNewLangCode(e.target.value)}
                className="w-20 sm:w-24 p-2 border border-frameBorder text-xs uppercase"
              />
              <input
                type="text"
                required
                placeholder="Label (e.g. French)"
                value={newLangLabel}
                onChange={(e) => setNewLangLabel(e.target.value)}
                className="flex-1 min-w-[140px] sm:min-w-0 p-2 border border-frameBorder text-xs"
              />
              <button type="submit" className="btn-primary py-2 px-4 text-xs shrink-0">
                Add
              </button>
            </form>
          </div>

          {/* Currencies Management */}
          <div className="bg-white border border-cardBorder p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
              <div>
                <h2 className="text-base font-bold">Store Currencies (Live FX Synced)</h2>
                <p className="text-[11px] text-brandMuted mt-0.5">
                  INR catalog pricing stays fixed while USD/EUR/GBP/AED sync daily via open FX feeds
                  {fxLastSyncedAt
                    ? ` · Synced ${new Date(fxLastSyncedAt).toLocaleString()} (${fxSource || 'open-fx'})`
                    : ''}
                  .
                </p>
              </div>
              <button
                type="button"
                disabled={syncingFx}
                onClick={async () => {
                  setSyncingFx(true);
                  await mutateSettings({ action: 'sync_fx_rates' });
                  setSyncingFx(false);
                }}
                className="btn-outline py-1.5 px-3 text-xs shrink-0"
              >
                {syncingFx ? 'Syncing...' : 'Sync Live FX Rates'}
              </button>
            </div>
            <div className="flex flex-col gap-2 mb-5">
              {currencies.map((curr) => (
                <div
                  key={curr.code}
                  className="flex flex-wrap items-center justify-between gap-2 border border-cardBorder px-3 py-2 text-xs"
                >
                  <span className="min-w-0">
                    <strong>{curr.code}</strong> ({curr.symbol}) — {curr.label} &bull; Rate:{' '}
                    {curr.rateFromUsd} / USD
                  </span>
                  <button
                    type="button"
                    disabled={currencies.length <= 1}
                    onClick={() => mutateSettings({ action: 'delete_currency', code: curr.code })}
                    className="text-brandMuted hover:text-red-700 disabled:opacity-30"
                    title="Delete currency"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await mutateSettings({
                  action: 'add_currency',
                  code: newCurrCode,
                  label: newCurrLabel,
                  symbol: newCurrSymbol,
                  rateFromUsd: newCurrRate.trim() ? Number(newCurrRate) : undefined,
                });
                if (ok) {
                  setNewCurrCode('');
                  setNewCurrLabel('');
                  setNewCurrSymbol('');
                  setNewCurrRate('');
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              <input
                type="text"
                required
                placeholder="Code (e.g. USD)"
                value={newCurrCode}
                onChange={(e) => setNewCurrCode(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs uppercase"
              />
              <input
                type="text"
                required
                placeholder="Symbol (e.g. $)"
                value={newCurrSymbol}
                onChange={(e) => setNewCurrSymbol(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
              <input
                type="text"
                required
                placeholder="Label (e.g. United States (USD $))"
                value={newCurrLabel}
                onChange={(e) => setNewCurrLabel(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs sm:col-span-2"
              />
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                placeholder="Rate (optional — auto-fills live FX)"
                value={newCurrRate}
                onChange={(e) => setNewCurrRate(e.target.value)}
                className="w-full min-w-0 p-2 border border-frameBorder text-xs"
              />
              <button type="submit" className="btn-primary py-2 px-4 text-xs">
                Add Currency
              </button>
            </form>
          </div>

          <AdminCommerceSettingsCard
            commerceConfig={commerceConfig}
            onSave={async (cfg) =>
              mutateSettings({ action: 'update_commerce_config', commerceConfig: cfg })
            }
          />

          <AdminTranslationsCard
            languages={languages}
            customTranslations={customTranslations}
            onSaveTranslations={async (langCode, map) =>
              mutateSettings({ action: 'save_translations', langCode, translations: map })
            }
          />
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Contact Inquiries</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{contacts.length}</strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Newsletter Subscribers</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">{subscribers.length}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Contact Inquiries */}
            <div className="lg:col-span-2 bg-white border border-cardBorder overflow-x-auto">
              <div className="p-4 border-b border-cardBorder flex items-center justify-between">
                <h2 className="text-base font-bold text-brandText">
                  Customer Contact Messages
                </h2>
                <span className="text-xs font-semibold text-brandMuted">{contacts.length} total</span>
              </div>
              {contacts.length === 0 ? (
                <p className="p-6 text-xs text-brandMuted">
                  No customer contact messages yet.
                </p>
              ) : (
                <>
                  <div className="divide-y divide-[#f0ece6]">
                    {contacts
                      .slice(
                        (Math.min(inqPage, Math.max(1, Math.ceil(contacts.length / inqPageSize))) - 1) *
                          inqPageSize,
                        Math.min(inqPage, Math.max(1, Math.ceil(contacts.length / inqPageSize))) *
                          inqPageSize
                      )
                      .map((c) => {
                    const status = c.status || 'pending';
                    const badgeClass =
                      status === 'resolved'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : status === 'in-review'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';
                    return (
                      <div key={c._id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="text-sm text-brandText">{c.name}</strong>
                            <a
                              href={`mailto:${c.email}`}
                              className="text-accent font-mono hover:underline break-all"
                            >
                              {c.email}
                            </a>
                            {c.phone && (
                              <a
                                href={`tel:${c.phone.replace(/\s+/g, '')}`}
                                className="font-mono text-brandText bg-pageBg border border-cardBorder px-1.5 py-0.5 rounded-[2px] hover:border-accent"
                              >
                                {c.phone}
                              </a>
                            )}
                            <span className="text-brandMuted text-[11px]">
                              {new Date(c.createdAt).toLocaleString()}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${badgeClass}`}
                            >
                              {status === 'in-review' ? 'In Review' : status}
                            </span>
                          </div>
                          <p className="text-brandText mt-1.5 whitespace-pre-wrap leading-relaxed">
                            {c.message}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for inquiry from ${c.name}`}
                            value={status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value as 'pending' | 'in-review' | 'resolved';
                              const res = await fetch('/api/admin/inquiries', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: c._id, status: nextStatus }),
                              });
                              if (res.ok) {
                                setContacts((prev) =>
                                  prev.map((item) =>
                                    item._id === c._id ? { ...item, status: nextStatus } : item
                                  )
                                );
                              }
                            }}
                            className="border border-borderColor bg-white px-2 py-1 text-[11px] font-medium text-brandText"
                          >
                            <option value="pending">Pending</option>
                            <option value="in-review">In Review</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch(`/api/admin/inquiries?id=${c._id}`, {
                                method: 'DELETE',
                              });
                              if (res.ok) {
                                setContacts((prev) => prev.filter((item) => item._id !== c._id));
                              }
                            }}
                            className="text-brandMuted hover:text-red-700 shrink-0 p-1"
                            title="Delete inquiry"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                  <TablePagination
                    total={contacts.length}
                    page={Math.min(inqPage, Math.max(1, Math.ceil(contacts.length / inqPageSize)))}
                    pageSize={inqPageSize}
                    onPageChange={setInqPage}
                    onPageSizeChange={setInqPageSize}
                  />
                </>
              )}
            </div>

            {/* Newsletter Subscribers */}
            <div className="bg-white border border-cardBorder">
              <div className="p-4 border-b border-cardBorder flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Newsletter List
                </h2>
                <button
                  type="button"
                  disabled={subscribers.length === 0}
                  onClick={() => {
                    const csv = [
                      'email,subscribed_at',
                      ...subscribers.map(
                        (s) =>
                          `"${s.email.replace(/"/g, '""')}","${new Date(s.createdAt).toISOString()}"`
                      ),
                    ].join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `bhadohi-looms-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="btn-outline py-1 px-2.5 text-[11px] disabled:opacity-40"
                >
                  Export CSV
                </button>
              </div>
              {subscribers.length === 0 ? (
                <p className="p-6 text-xs text-brandMuted">
                  No newsletter subscribers yet.
                </p>
              ) : (
                <>
                  <div className="divide-y divide-[#f0ece6]">
                    {subscribers
                      .slice(
                        (Math.min(subPage, Math.max(1, Math.ceil(subscribers.length / subPageSize))) - 1) *
                          subPageSize,
                        Math.min(subPage, Math.max(1, Math.ceil(subscribers.length / subPageSize))) *
                          subPageSize
                      )
                      .map((s) => (
                        <div key={s._id} className="px-4 py-3 flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-brandText truncate">{s.email}</span>
                          <span className="text-[11px] text-brandMuted shrink-0">
                            {new Date(s.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                  </div>
                  <TablePagination
                    total={subscribers.length}
                    page={Math.min(subPage, Math.max(1, Math.ceil(subscribers.length / subPageSize)))}
                    pageSize={subPageSize}
                    onPageChange={setSubPage}
                    onPageSizeChange={setSubPageSize}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'custom' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Total Requests</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-brandText">
                {customRequests.length}
              </strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Pending Review</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-amber-700">
                {customRequests.filter((r) => (r.status || 'pending') === 'pending').length}
              </strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Quoted</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-sky-700">
                {customRequests.filter((r) => r.status === 'quoted').length}
              </strong>
            </div>
            <div className="bg-white border border-cardBorder p-4 sm:p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brandMuted">Accepted / Done</span>
              <strong className="block text-2xl sm:text-3xl font-bold mt-1.5 text-emerald-700">
                {
                  customRequests.filter(
                    (r) => r.status === 'accepted' || r.status === 'completed'
                  ).length
                }
              </strong>
            </div>
          </div>

          <div className="bg-white border border-cardBorder">
            <div className="p-4 border-b border-cardBorder flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 border border-frameBorder px-2.5 py-1.5 w-full sm:w-80">
                <Search size={14} className="text-brandMuted shrink-0" />
                <input
                  type="text"
                  placeholder="Search carpet, customer, email, notes..."
                  value={customSearch}
                  onChange={(e) => {
                    setCustomSearch(e.target.value);
                    setCustomPage(1);
                  }}
                  className="text-xs outline-none flex-1 min-w-0"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter custom quotes by status"
                  value={customStatusFilter}
                  onChange={(e) => {
                    setCustomStatusFilter(e.target.value);
                    setCustomPage(1);
                  }}
                  className="p-2 border border-frameBorder text-xs bg-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">pending</option>
                  <option value="quoted">quoted</option>
                  <option value="accepted">accepted</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
                <button
                  type="button"
                  disabled={filteredCustomRequests.length === 0}
                  onClick={() => {
                    const rows = [
                      ['ID', 'Product', 'WidthFt', 'LengthFt', 'SqFt', 'EstBaseUSD', 'Customer', 'Email', 'Phone', 'Status', 'Notes', 'Date'],
                      ...filteredCustomRequests.map((r) => [
                        r._id,
                        r.productTitle,
                        String(r.widthFt),
                        String(r.lengthFt),
                        String(Math.round(r.widthFt * r.lengthFt)),
                        String(r.estimatedPrice),
                        r.customerName,
                        r.customerEmail,
                        r.customerPhone || '',
                        r.status || 'pending',
                        r.notes || '',
                        new Date(r.createdAt).toISOString(),
                      ]),
                    ];
                    const csv = rows
                      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
                      .join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `bhadohi-looms-custom-quotes-${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="btn-outline py-2 px-3 text-xs disabled:opacity-40"
                >
                  Export CSV
                </button>
              </div>
            </div>

            {filteredCustomRequests.length === 0 ? (
              <p className="p-8 text-center text-xs text-brandMuted">
                No custom size requests found.
              </p>
            ) : (
              <div className="divide-y divide-[#f0ece6]">
                {filteredCustomRequests
                  .slice((customPage - 1) * customPageSize, customPage * customPageSize)
                  .map((req) => {
                    const status = (req.status || 'pending').toLowerCase();
                    const badgeClass =
                      status === 'completed' || status === 'accepted'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : status === 'quoted'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : status === 'cancelled'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';
                    const sqFt = Math.round(req.widthFt * req.lengthFt);
                    return (
                      <div
                        key={req._id}
                        className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 text-xs"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="text-sm text-brandText">{req.productTitle}</strong>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${badgeClass}`}
                            >
                              {status}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-pageBg border border-cardBorder text-brandMuted font-semibold">
                              {req.productId === 'bespoke-custom' ? 'Custom Studio' : 'Product Calc'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span>
                              Dimensions:{' '}
                              <strong className="text-brandText">
                                {req.widthFt} × {req.lengthFt} ft
                              </strong>{' '}
                              <span className="text-brandMuted">({sqFt} sq. ft.)</span>
                            </span>
                            <span>
                              Est. Quote:{' '}
                              <strong className="text-accent">
                                {formatPrice(req.estimatedPrice)}
                              </strong>
                            </span>
                          </div>

                          <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-[11px] text-brandMuted">
                            <strong className="text-brandText">{req.customerName}</strong>
                            <a
                              href={`mailto:${req.customerEmail}`}
                              className="font-mono text-accent break-all hover:underline"
                            >
                              {req.customerEmail}
                            </a>
                            {req.customerPhone && (
                              <a
                                href={`tel:${req.customerPhone.replace(/\s+/g, '')}`}
                                className="font-mono text-brandText bg-pageBg border border-cardBorder px-1.5 py-0.5 rounded-[2px] hover:border-accent"
                              >
                                {req.customerPhone}
                              </a>
                            )}
                            <span>{new Date(req.createdAt).toLocaleString()}</span>
                          </div>

                          {req.notes && (
                            <p className="text-brandText bg-pageBg/60 border border-cardBorder p-2.5 rounded-[2px] whitespace-pre-wrap leading-relaxed">
                              {req.notes}
                            </p>
                          )}

                          {(() => {
                            const draft = customQuoteDrafts[req._id] || {
                              finalPriceInr:
                                typeof req.finalPrice === 'number' && req.finalPrice > 0
                                  ? String(Math.round(req.finalPrice * inrRate))
                                  : '',
                              leadTime: req.leadTime || '',
                              cadUrl: req.cadUrl || '',
                              adminNote: req.adminNote || '',
                            };
                            const setDraft = (patch: Partial<typeof draft>) =>
                              setCustomQuoteDrafts((prev) => ({
                                ...prev,
                                [req._id]: { ...draft, ...patch },
                              }));
                            return (
                              <div className="mt-2 pt-2 border-t border-cardBorder grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-0.5">
                                    Final Quote (₹ INR)
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder={String(Math.round(req.estimatedPrice * inrRate))}
                                    value={draft.finalPriceInr}
                                    onChange={(e) => setDraft({ finalPriceInr: e.target.value })}
                                    className="w-full p-1.5 border border-frameBorder bg-white text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-0.5">
                                    Lead Time
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 5–6 weeks"
                                    value={draft.leadTime}
                                    onChange={(e) => setDraft({ leadTime: e.target.value })}
                                    className="w-full p-1.5 border border-frameBorder bg-white text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-0.5">
                                    CAD / Artwork URL
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="https://..."
                                    value={draft.cadUrl}
                                    onChange={(e) => setDraft({ cadUrl: e.target.value })}
                                    className="w-full p-1.5 border border-frameBorder bg-white text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-0.5">
                                    Studio Note (Shown to Buyer)
                                  </label>
                                  <div className="flex gap-1.5">
                                    <input
                                      type="text"
                                      placeholder="Loom note..."
                                      value={draft.adminNote}
                                      onChange={(e) => setDraft({ adminNote: e.target.value })}
                                      className="flex-1 min-w-0 p-1.5 border border-frameBorder bg-white text-xs"
                                    />
                                    <button
                                      type="button"
                                      disabled={savingCustomId === req._id}
                                      onClick={() => saveCustomQuoteDetails(req)}
                                      className="btn-primary py-1 px-2.5 text-[11px] shrink-0"
                                    >
                                      {savingCustomId === req._id ? '...' : 'Save'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for custom quote from ${req.customerName}`}
                            value={status}
                            onChange={(e) => updateCustomSizeStatus(req._id, e.target.value)}
                            className="border border-borderColor bg-white px-2.5 py-1.5 text-xs font-medium text-brandText"
                          >
                            <option value="pending">pending</option>
                            <option value="quoted">quoted</option>
                            <option value="accepted">accepted</option>
                            <option value="completed">completed</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteCustomSize(req._id)}
                            className="text-brandMuted hover:text-red-700 shrink-0 p-1.5"
                            title="Delete custom quote"
                            aria-label="Delete custom quote"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            <TablePagination
              total={filteredCustomRequests.length}
              page={customPage}
              pageSize={customPageSize}
              onPageChange={setCustomPage}
              onPageSizeChange={setCustomPageSize}
            />
          </div>
        </div>
      )}

      {tab === 'coupons' && <AdminCouponsTab coupons={coupons} onReload={loadData} />}

      {tab === 'reviews' && (
        <AdminReviewsTab
          reviews={reviews}
          productTitleById={productTitleById}
          onReload={loadData}
        />
      )}
      {(editingProduct || addDrawerOpen) && (
        <ProductEditorModal
          product={editingProduct}
          categories={categories}
          availableTags={tags}
          onClose={() => {
            setEditingProduct(null);
            setAddDrawerOpen(false);
          }}
          onSaved={loadData}
          onUploadImage={uploadToCloudinary}
          uploadingField={uploadingField}
        />
      )}
      {/* Add Drawer removed — unified with ProductEditorModal */}
        </div>
      </div>
      </div>
      {/* Bulk Import Preview Modal */}
      {bulkPreviewRows && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setBulkPreviewRows(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-cardBorder p-4 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-cardBorder pb-3 mb-4 gap-3 flex-wrap">
              <div>
                <h3 className="text-base font-bold">
                  Bulk Import Preview ({bulkPreviewRows.length} products)
                </h3>
                <p className="text-xs text-brandMuted">
                  Review parsed rows, upload individual photos, or batch-upload images (matched by row # or filename).
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <label className="flex items-center gap-1.5 text-xs border border-frameBorder px-2.5 py-1.5 bg-pageBg">
                  <span className="text-brandMuted">Price Currency:</span>
                  <select
                    value={bulkPriceCurrency}
                    onChange={(e) => setBulkPriceCurrency(e.target.value as 'INR' | 'USD')}
                    className="bg-transparent font-semibold outline-none"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </label>
                <label className="btn-outline py-1.5 px-3 text-xs cursor-pointer">
                  <Upload size={13} />{' '}
                  {uploadingField === 'bulk-batch' ? 'Uploading...' : 'Batch Upload Images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length === 0) return;
                      setUploadingField('bulk-batch');
                      try {
                        for (let fIdx = 0; fIdx < files.length; fIdx += 1) {
                          const file = files[fIdx];
                          const formData = new FormData();
                          formData.append('file', file);
                          formData.append('folder', 'carpet-haven');
                          const res = await fetch('/api/upload', { method: 'POST', body: formData });
                          const data = await res.json();
                          if (!res.ok || !data.url) continue;

                          const baseName = file.name.replace(/\.[^.]+$/, '').toLowerCase();
                          const numMatch = baseName.match(/^(\d+)$/);
                          setBulkPreviewRows((prev) => {
                            if (!prev) return prev;
                            const next = [...prev];
                            let targetIdx = -1;
                            if (numMatch) {
                              const oneBased = Number(numMatch[1]) - 1;
                              if (oneBased >= 0 && oneBased < next.length) targetIdx = oneBased;
                            }
                            if (targetIdx === -1) {
                              targetIdx = next.findIndex((r) => {
                                const slug = (r.title || '')
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, '-')
                                  .replace(/^-|-$/g, '');
                                return slug && (baseName === slug || baseName.includes(slug));
                              });
                            }
                            if (targetIdx === -1 && fIdx < next.length) {
                              targetIdx = fIdx;
                            }
                            if (targetIdx >= 0 && targetIdx < next.length) {
                              next[targetIdx] = { ...next[targetIdx], image: data.url };
                            }
                            return next;
                          });
                        }
                      } finally {
                        setUploadingField(null);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setBulkPreviewRows(null)}
                  aria-label="Close Preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto border border-cardBorder mb-4">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="bg-pageBg border-b border-cardBorder sticky top-0">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Photo</th>
                    <th className="p-2.5">Title</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Price ({bulkPriceCurrency})</th>
                    <th className="p-2.5">Material</th>
                    <th className="p-2.5">Sizes &amp; Pricing</th>
                    <th className="p-2.5">In Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ece6]">
                  {bulkPreviewRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5 text-brandMuted">{idx + 1}</td>
                      <td className="p-2.5">
                        <div className="flex items-center gap-2">
                          {row.image ? (
                            <img
                              src={row.image}
                              alt={row.title || 'Preview'}
                              className="w-10 h-12 object-cover border border-cardBorder shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-12 bg-pageBg border border-dashed border-frameBorder flex items-center justify-center text-[9px] text-brandMuted shrink-0">
                              None
                            </div>
                          )}
                          <label className="text-[11px] text-accent underline cursor-pointer whitespace-nowrap">
                            {uploadingField === `bulk-row-${idx}` ? '...' : 'Upload'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                uploadToCloudinary(
                                  f,
                                  (url) =>
                                    setBulkPreviewRows((prev) =>
                                      prev
                                        ? prev.map((r, rIdx) =>
                                            rIdx === idx ? { ...r, image: url } : r
                                          )
                                        : prev
                                    ),
                                  `bulk-row-${idx}`
                                );
                              }}
                            />
                          </label>
                        </div>
                      </td>
                      <td className="p-2.5 font-semibold">{row.title || '—'}</td>
                      <td className="p-2.5">{row.categorySlug || 'wool-rugs'}</td>
                      <td className="p-2.5 font-semibold">
                        {row.price
                          ? `${bulkPriceCurrency === 'INR' ? '₹' : '$'}${Number(row.price).toLocaleString('en-IN')}`
                          : '—'}
                      </td>
                      <td className="p-2.5">{row.material || 'Wool'}</td>
                      <td className="p-2.5">
                        <div>{row.size || '4×6 ft'}</div>
                        {row.sizes && (
                          <div className="text-[10px] text-brandMuted mt-0.5 max-w-[220px] truncate" title={row.sizes}>
                            {row.sizes.split('|').length} sizes ({row.sizes})
                          </div>
                        )}
                      </td>
                      <td className="p-2.5">{row.inStock || 'true'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBulkPreviewRows(null)}
                className="btn-outline py-2 px-4 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bulkImporting}
                onClick={async () => {
                  setBulkImporting(true);
                  try {
                    const res = await fetch('/api/admin/products/bulk', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        products: bulkPreviewRows,
                        priceCurrency: bulkPriceCurrency,
                      }),
                    });
                    const data = await res.json();
                    if (res.ok) {
                      setBulkMsg(`Imported ${data.createdCount} carpet(s) successfully.`);
                      setBulkPreviewRows(null);
                      await loadData();
                    } else {
                      setBulkMsg(data.error || 'Bulk import failed.');
                      setBulkPreviewRows(null);
                    }
                  } finally {
                    setBulkImporting(false);
                  }
                }}
                className="btn-primary py-2 px-5 text-xs"
              >
                {bulkImporting
                  ? 'Importing...'
                  : `Confirm & Import (${bulkPreviewRows.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right-Side Order Details Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex justify-end"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawerRight bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl border-l border-cardBorder p-6 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between border-b border-cardBorder pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  Order Details
                </span>
                <h2 className="text-xl font-bold text-brandText mt-0.5">
                  Order #{selectedOrder._id.slice(-8)}
                </h2>
                <p className="text-xs text-brandMuted mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()} &bull; Full ID:{' '}
                  <span className="font-mono">{selectedOrder._id}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-brandMuted hover:text-brandText"
                aria-label="Close order drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Fulfillment & Payment Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-cardBorder bg-pageBg/50 p-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-1.5">
                  Status
                </span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => updateOrderStatus(selectedOrder._id, e.target.value)}
                  className="w-full p-2 border border-frameBorder bg-white text-sm font-semibold"
                >
                  <option value="confirmed">confirmed</option>
                  <option value="weaving">weaving</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
              <div className="border border-cardBorder bg-pageBg/50 p-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-1">
                  Payment Mode
                </span>
                <strong className="text-base uppercase text-brandText">
                  {selectedOrder.paymentMethod || 'COD'}
                </strong>
              </div>
              <div className="border border-cardBorder bg-pageBg/50 p-3.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-1">
                  Order Total
                </span>
                <strong className="text-lg font-bold text-accent">
                  {selectedOrder.currency} {selectedOrder.subtotal.toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            {/* Customer & Shipping Information */}
            <div className="border border-cardBorder p-4 flex flex-col gap-2.5">
              <h3 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
                Customer &amp; Shipping Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="block text-xs text-brandMuted">Customer Name</span>
                  <strong className="text-brandText">{selectedOrder.customerName}</strong>
                </div>
                <div>
                  <span className="block text-xs text-brandMuted">Phone Number</span>
                  <strong className="text-brandText">{selectedOrder.customerPhone || '—'}</strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-xs text-brandMuted">Email Address</span>
                  <span className="text-brandText">{selectedOrder.customerEmail}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-xs text-brandMuted">Shipping Address</span>
                  <p className="text-brandText leading-relaxed mt-0.5">
                    {selectedOrder.shippingAddress}
                  </p>
                </div>
                {(selectedOrder.promoCode || (selectedOrder.discountAmount ?? 0) > 0) && (
                  <div className="sm:col-span-2 bg-emerald-50/70 border border-emerald-200 px-3 py-2 rounded-[2px] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      Promo Applied:{' '}
                      <strong className="text-emerald-800">
                        {selectedOrder.promoCode || 'Discount'}
                      </strong>
                    </span>
                    {(selectedOrder.discountAmount ?? 0) > 0 && (
                      <strong className="text-emerald-800">
                        -{selectedOrder.currency}{' '}
                        {(selectedOrder.discountAmount || 0).toLocaleString('en-IN')}
                      </strong>
                    )}
                  </div>
                )}
                {selectedOrder.orderNote && (
                  <div className="sm:col-span-2 bg-pageBg border border-cardBorder p-2.5 rounded-[2px]">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-brandMuted mb-0.5">
                      Customer Delivery / Loom Note
                    </span>
                    <p className="text-xs text-brandText whitespace-pre-wrap leading-relaxed">
                      {selectedOrder.orderNote}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Ordered Items */}
            <div className="border border-cardBorder p-4 flex flex-col gap-3">
              <h3 className="text-sm font-bold text-brandText border-b border-cardBorder pb-2">
                Ordered Carpets ({selectedOrder.items.length})
              </h3>
              <div className="divide-y divide-[#f0ece6]">
                {selectedOrder.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-sm"
                  >
                    <div>
                      <strong className="block text-brandText">{it.title}</strong>
                      <span className="text-xs text-brandMuted">
                        Size: {it.size} &bull; Color: {it.color} &bull; Qty: {it.quantity}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <strong className="block text-brandText">
                        {selectedOrder.currency} {(it.price * it.quantity).toLocaleString('en-IN')}
                      </strong>
                      <span className="text-xs text-brandMuted">
                        {selectedOrder.currency} {it.price.toLocaleString('en-IN')} each
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {((selectedOrder.codFee ?? 0) > 0 || (selectedOrder.taxAmount ?? 0) > 0) && (
                <div className="border-t border-cardBorder pt-2 text-xs space-y-1">
                  {(selectedOrder.codFee ?? 0) > 0 && (
                    <div className="flex justify-between text-brandMuted">
                      <span>Cash on Delivery Fee</span>
                      <span>
                        +{selectedOrder.currency} {(selectedOrder.codFee || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {(selectedOrder.taxAmount ?? 0) > 0 && (
                    <div className="flex justify-between text-brandMuted">
                      <span>GST ({selectedOrder.gstRate ?? 0}%)</span>
                      <span>
                        {selectedOrder.currency} {(selectedOrder.taxAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Tracking, Admin Notes & Refunds */}
            <div className="border border-cardBorder p-4 flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between border-b border-cardBorder pb-2">
                <h3 className="text-sm font-bold text-brandText">
                  Shipment Tracking, Studio Note &amp; Refund
                </h3>
                <button
                  type="button"
                  disabled={savingOrderFulfill}
                  onClick={() => saveOrderFulfillment(selectedOrder._id)}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  {savingOrderFulfill ? 'Saving...' : 'Save Fulfillment'}
                </button>
              </div>
              {orderFulfillMsg && (
                <p className="bg-pageBg border border-cardBorder px-2.5 py-1.5 text-brandText">
                  {orderFulfillMsg}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Courier Partner
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BlueDart / Delhivery / DHL"
                    value={orderFulfillDraft.courierName}
                    onChange={(e) =>
                      setOrderFulfillDraft({ ...orderFulfillDraft, courierName: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Tracking / AWB Number
                  </label>
                  <input
                    type="text"
                    placeholder="AWB123456789"
                    value={orderFulfillDraft.trackingNumber}
                    onChange={(e) =>
                      setOrderFulfillDraft({ ...orderFulfillDraft, trackingNumber: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Live Tracking URL
                  </label>
                  <input
                    type="text"
                    placeholder="https://track.carrier.com/..."
                    value={orderFulfillDraft.trackingUrl}
                    onChange={(e) =>
                      setOrderFulfillDraft({ ...orderFulfillDraft, trackingUrl: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Studio Dispatch Note (Visible on Order Tracking)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Packed in moisture-sealed roll, dispatched from Bhadohi."
                    value={orderFulfillDraft.adminNote}
                    onChange={(e) =>
                      setOrderFulfillDraft({ ...orderFulfillDraft, adminNote: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Refund Status
                  </label>
                  <select
                    value={orderFulfillDraft.refundStatus}
                    onChange={(e) =>
                      setOrderFulfillDraft({
                        ...orderFulfillDraft,
                        refundStatus: e.target.value as 'none' | 'requested' | 'refunded',
                      })
                    }
                    className="w-full p-2 border border-frameBorder bg-white text-xs"
                  >
                    <option value="none">None</option>
                    <option value="requested">Refund Requested</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-brandMuted mb-1">
                    Refund Reason / Ref
                  </label>
                  <input
                    type="text"
                    placeholder="Txn ref or reason"
                    value={orderFulfillDraft.refundNote}
                    onChange={(e) =>
                      setOrderFulfillDraft({ ...orderFulfillDraft, refundNote: e.target.value })
                    }
                    className="w-full p-2 border border-frameBorder text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="mt-auto sticky bottom-0 bg-white pt-3 border-t border-cardBorder flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="btn-outline py-2 px-5 text-xs sm:text-[13px]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const ord = selectedOrder;
                  setSelectedOrder(null);
                  setPrintingOrder(ord);
                }}
                className="btn-primary py-2 px-5 text-xs sm:text-[13px]"
              >
                <Printer size={15} /> Print Invoice Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Order Invoice Modal */}
      {printingOrder && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 print:static print:bg-white print:p-0"
          onClick={() => setPrintingOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-8 shadow-2xl border border-cardBorder print:shadow-none print:border-0 print:max-h-none print:w-full"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cardBorder pb-4 sm:pb-5 mb-5 sm:mb-6">
              <div>
                <img src="/logo.svg" alt="Bhadohi Looms" className="h-10 sm:h-12 w-auto mb-2" />
                <p className="text-xs text-brandMuted">
                  {siteMedia.footer?.phone || DEFAULT_FOOTER.phone} &bull;{' '}
                  {siteMedia.footer?.email || DEFAULT_FOOTER.email}
                </p>
                {commerceConfig.storeGstin && (
                  <p className="text-[11px] font-mono text-brandText mt-0.5">
                    GSTIN: {commerceConfig.storeGstin}
                  </p>
                )}
              </div>
              <div className="text-left sm:text-right">
                <h2 className="text-xl font-bold uppercase tracking-wider text-accent">
                  Tax Invoice
                </h2>
                <p className="text-xs font-mono mt-1">Order #{printingOrder._id.slice(-8)}</p>
                <p className="text-xs text-brandMuted">
                  Date: {new Date(printingOrder.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 text-xs">
              <div className="min-w-0">
                <p className="font-bold uppercase text-brandMuted mb-1">Bill / Ship To</p>
                <p className="font-bold text-sm">{printingOrder.customerName}</p>
                <p className="break-all">{printingOrder.customerEmail}</p>
                {printingOrder.customerPhone && <p>{printingOrder.customerPhone}</p>}
                <p className="text-brandMuted mt-1">{printingOrder.shippingAddress}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-bold uppercase text-brandMuted mb-1">Order Info</p>
                <p>
                  Status: <strong className="uppercase">{printingOrder.status}</strong>
                </p>
                <p>
                  Payment:{' '}
                  <strong className="uppercase">
                    {printingOrder.paymentMethod || 'COD'}
                  </strong>
                </p>
                {printingOrder.trackingNumber && (
                  <p>
                    {printingOrder.courierName || 'Courier'}:{' '}
                    <strong className="font-mono">{printingOrder.trackingNumber}</strong>
                  </p>
                )}
              </div>
            </div>

            <div className="overflow-x-auto mb-6 -mx-1 px-1">
              <table className="w-full min-w-[460px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-pageBg border-y border-cardBorder">
                    <th className="py-2.5 px-3">Carpet</th>
                    <th className="py-2.5 px-3">Variant</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {printingOrder.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 font-semibold">{it.title}</td>
                      <td className="py-2.5 px-3 text-brandMuted">
                        {it.size}, {it.color}
                      </td>
                      <td className="py-2.5 px-3 text-right">{it.quantity}</td>
                      <td className="py-2.5 px-3 text-right">
                        {printingOrder.currency} {it.price.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {printingOrder.currency} {(it.price * it.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap justify-between items-start gap-4 border-t border-cardBorder pt-4 mb-6">
              <div className="flex-1 min-w-[200px] text-xs text-brandMuted space-y-1">
                {printingOrder.orderNote && (
                  <p className="bg-pageBg border border-cardBorder p-2 rounded-[2px] text-brandText">
                    <strong className="block text-[10px] uppercase tracking-wider text-brandMuted mb-0.5">
                      Order Note
                    </strong>
                    {printingOrder.orderNote}
                  </p>
                )}
              </div>
              <div className="w-56 text-xs space-y-1 ml-auto">
                {(printingOrder.discountAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>
                      Discount {printingOrder.promoCode ? `(${printingOrder.promoCode})` : ''}
                    </span>
                    <span>
                      -{printingOrder.currency}{' '}
                      {(printingOrder.discountAmount || 0).toLocaleString()}
                    </span>
                  </div>
                )}
                {(printingOrder.codFee ?? 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-brandMuted">COD Handling Fee</span>
                    <span>
                      {printingOrder.currency} {(printingOrder.codFee || 0).toLocaleString()}
                    </span>
                  </div>
                )}
                {(printingOrder.taxAmount ?? 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-brandMuted">GST ({printingOrder.gstRate ?? 0}%)</span>
                    <span>
                      {printingOrder.currency} {(printingOrder.taxAmount || 0).toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-brandMuted">Shipping</span>
                  <span>Included</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-cardBorder">
                  <span>Grand Total</span>
                  <span>
                    {printingOrder.currency} {printingOrder.subtotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-brandMuted text-center border-t border-cardBorder pt-4">
              Thank you for choosing Bhadohi Looms — Handcrafted Luxury Carpets.
            </p>

            <div className="flex justify-end gap-2 mt-6 print:hidden">
              <button
                type="button"
                onClick={() => setPrintingOrder(null)}
                className="btn-outline py-2 px-4 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary py-2 px-5 text-xs"
              >
                <Printer size={14} /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading admin dashboard...</div>}>
      <AdminDashboardInner />
    </Suspense>
  );
}
