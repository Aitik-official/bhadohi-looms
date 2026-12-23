'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORIES,
  CategoryItem,
  CommerceConfig,
  CurrencyOption,
  DEFAULT_COMMERCE_CONFIG,
  DEFAULT_CURRENCIES,
  DEFAULT_FOOTER,
  DEFAULT_LANGUAGES,
  DEFAULT_POLICIES,
  DEFAULT_SITE_MEDIA,
  LanguageOption,
  PolicyItem,
  ProductItem,
  CARPET_PAD_PRICE,
  SiteMediaData,
  TEXTURE_SWATCH_PRICE,
} from '@/data/catalog';
import { translate, TranslationKey } from '@/lib/i18n';

const CART_STORAGE_KEY = 'carpet_haven_cart';
const WISHLIST_STORAGE_KEY = 'carpet_haven_wishlist';
const CURRENCY_STORAGE_KEY = 'carpet_haven_currency';
const LANGUAGE_STORAGE_KEY = 'carpet_haven_language';
const ORDER_NOTE_STORAGE_KEY = 'carpet_haven_order_note';

export interface CartLine {
  product: ProductItem;
  color: string;
  size: string;
  unitPrice: number;
  quantity: number;
  includeRugPad?: boolean;
  isSwatch?: boolean;
}

export interface CustomerAddress {
  _id?: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface CustomerPreferences {
  orderUpdatesSms: boolean;
  orderUpdatesWhatsapp: boolean;
  newsletter: boolean;
  customLoomAlerts: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  companyName?: string;
  gstin?: string;
  preferredContact?: 'whatsapp' | 'email' | 'phone';
  preferredRoomStyle?: string;
  preferredCurrency?: string;
  preferences?: CustomerPreferences;
  createdAt?: string;
  addresses: CustomerAddress[];
  wishlist?: string[];
}

interface StoreContextValue {
  cart: CartLine[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickViewProduct: ProductItem | null;
  setQuickViewProduct: (p: ProductItem | null) => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  addToCart: (
    product: ProductItem,
    color?: string,
    quantity?: number,
    size?: string,
    unitPrice?: number,
    includeRugPad?: boolean,
    isSwatch?: boolean
  ) => void;
  updateQty: (productId: string, color: string, size: string, quantity: number, isSwatch?: boolean) => void;
  toggleRugPad: (productId: string, color: string, size: string) => void;
  removeFromCart: (productId: string, color: string, size: string, isSwatch?: boolean) => void;
  clearCart: () => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
  cartCount: number;
  cartSubtotal: number;
  currencies: CurrencyOption[];
  languages: LanguageOption[];
  policies: PolicyItem[];
  navCategories: CategoryItem[];
  footerConfig: typeof DEFAULT_FOOTER;
  announcementText: string;
  commerceConfig: CommerceConfig;
  customTranslations: Record<string, Record<string, string>>;
  siteMedia: SiteMediaData;
  rugPadPriceUsd: number;
  swatchPriceUsd: number;
  currency: string;
  setCurrency: (c: string) => void;
  language: string;
  setLanguage: (l: string) => void;
  refreshStoreSettings: () => Promise<void>;
  refreshSiteChrome: () => Promise<void>;
  customer: CustomerUser | null;
  customerLoaded: boolean;
  refreshCustomer: () => Promise<void>;
  logoutCustomer: () => Promise<void>;
  t: (key: TranslationKey) => string;
  formatPrice: (price: number) => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orderNote, setOrderNote] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyOption[]>(DEFAULT_CURRENCIES);
  const [languages, setLanguages] = useState<LanguageOption[]>(DEFAULT_LANGUAGES);
  const [policies, setPolicies] = useState<PolicyItem[]>(DEFAULT_POLICIES);
  const [navCategories, setNavCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [footerConfig, setFooterConfig] = useState<typeof DEFAULT_FOOTER>(DEFAULT_FOOTER);
  const [announcementText, setAnnouncementText] = useState<string>('');
  const [commerceConfig, setCommerceConfig] = useState<CommerceConfig>(DEFAULT_COMMERCE_CONFIG);
  const [customTranslations, setCustomTranslations] = useState<
    Record<string, Record<string, string>>
  >({});
  const [siteMedia, setSiteMedia] = useState<SiteMediaData>(DEFAULT_SITE_MEDIA);
  const [currency, setCurrency] = useState<string>(DEFAULT_CURRENCIES[0].code);
  const [language, setLanguage] = useState<string>(DEFAULT_LANGUAGES[0].code);
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [customerLoaded, setCustomerLoaded] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshCustomer = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.user || null);
        if (data.user && Array.isArray(data.user.wishlist)) {
          setWishlist((prev) => {
            const merged = Array.from(new Set([...prev, ...data.user.wishlist]));
            return merged;
          });
        }
      }
    } catch {
      // Ignore
    } finally {
      setCustomerLoaded(true);
    }
  };

  const logoutCustomer = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCustomer(null);
  };

  const refreshStoreSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.currencies) && data.currencies.length > 0) {
        setCurrencies(data.currencies);
        setCurrency((prev) =>
          data.currencies.some((c: CurrencyOption) => c.code === prev)
            ? prev
            : data.currencies[0].code
        );
      }
      if (Array.isArray(data.languages) && data.languages.length > 0) {
        setLanguages(data.languages);
        setLanguage((prev) =>
          data.languages.some((l: LanguageOption) => l.code === prev)
            ? prev
            : data.languages[0].code
        );
      }
      if (Array.isArray(data.policies) && data.policies.length > 0) {
        setPolicies(data.policies);
      }
      if (data.commerceConfig && typeof data.commerceConfig === 'object') {
        setCommerceConfig({ ...DEFAULT_COMMERCE_CONFIG, ...data.commerceConfig });
      }
      if (data.customTranslations && typeof data.customTranslations === 'object') {
        setCustomTranslations(data.customTranslations);
      }
    } catch {
      // Keep defaults
    }
  };

  const refreshSiteChrome = async () => {
    try {
      const [catRes, mediaRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/media'),
      ]);
      if (catRes.ok) {
        const d = await catRes.json();
        if (Array.isArray(d.categories) && d.categories.length > 0) {
          setNavCategories(d.categories);
        }
      }
      if (mediaRes.ok) {
        const d = await mediaRes.json();
        if (d?.media) {
          setSiteMedia({ ...DEFAULT_SITE_MEDIA, ...d.media });
        }
        if (d?.media?.footer) {
          setFooterConfig({ ...DEFAULT_FOOTER, ...d.media.footer });
        }
        if (d?.media?.announcementText) {
          setAnnouncementText(d.media.announcementText);
        }
      }
    } catch {
      // Keep defaults
    }
  };

  useEffect(() => {
    let initialIds: string[] = [];
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
          initialIds.push(...parsed.map((l) => l?.product?.id).filter(Boolean));
        }
      }
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist);
        if (Array.isArray(parsed)) {
          setWishlist(parsed);
          initialIds.push(...parsed.filter((x): x is string => typeof x === 'string'));
        }
      }
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCurrency) setCurrency(savedCurrency);
      const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage) setLanguage(savedLanguage);
      const savedNote = localStorage.getItem(ORDER_NOTE_STORAGE_KEY);
      if (savedNote) setOrderNote(savedNote);
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }

    const pruneStaleItems = async (ids: string[]) => {
      const uniqueIds = Array.from(new Set(ids)).filter(Boolean);
      if (uniqueIds.length === 0) return;
      try {
        const res = await fetch(`/api/products?ids=${encodeURIComponent(uniqueIds.join(','))}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data.products)) return;
        const validSet = new Set<string>(
          data.products.map((p: { id: string }) => p.id).filter(Boolean)
        );
        setCart((prev) => {
          const next = prev.filter((line) => validSet.has(line.product?.id));
          return next.length === prev.length ? prev : next;
        });
        setWishlist((prev) => {
          const next = prev.filter((id) => validSet.has(id));
          return next.length === prev.length ? prev : next;
        });
      } catch {
        // Ignore network pruning error
      }
    };

    refreshStoreSettings();
    refreshSiteChrome();
    refreshCustomer().then(() => {
      pruneStaleItems(initialIds);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDER_NOTE_STORAGE_KEY, orderNote);
    } catch {
      // Ignore storage errors
    }
  }, [orderNote, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage errors
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage errors
    }
  }, [currency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language.toLowerCase();
    }
  }, [language, hydrated]);

  const inrRate = currencies.find((c) => c.code === 'INR')?.rateFromUsd || 84;
  const rugPadPriceUsd =
    commerceConfig.rugPadPriceInr > 0 ? commerceConfig.rugPadPriceInr / inrRate : CARPET_PAD_PRICE;
  const swatchPriceUsd =
    commerceConfig.textureSwatchPriceInr > 0
      ? commerceConfig.textureSwatchPriceInr / inrRate
      : TEXTURE_SWATCH_PRICE;

  const addToCart = (
    product: ProductItem,
    color?: string,
    quantity = 1,
    size?: string,
    unitPrice?: number,
    includeRugPad = false,
    isSwatch = false
  ) => {
    const selectedColor = color || product.colors[0] || 'Brown';
    const selectedSize = isSwatch ? '12×12" Swatch' : size || product.size;
    const priceToUse = isSwatch ? swatchPriceUsd : unitPrice ?? product.price;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.color === selectedColor &&
          item.size === selectedSize &&
          Boolean(item.isSwatch) === isSwatch
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + quantity,
          includeRugPad: next[idx].includeRugPad || includeRugPad,
        };
        return next;
      }
      return [
        ...prev,
        {
          product,
          color: selectedColor,
          size: selectedSize,
          unitPrice: priceToUse,
          quantity,
          includeRugPad: isSwatch ? false : includeRugPad,
          isSwatch,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateQty = (
    productId: string,
    color: string,
    size: string,
    quantity: number,
    isSwatch = false
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, color, size, isSwatch);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.color === color &&
        item.size === size &&
        Boolean(item.isSwatch) === isSwatch
          ? { ...item, quantity }
          : item
      )
    );
  };

  const toggleRugPad = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.color === color &&
        item.size === size &&
        !item.isSwatch
          ? { ...item, includeRugPad: !item.includeRugPad }
          : item
      )
    );
  };

  const removeFromCart = (
    productId: string,
    color: string,
    size: string,
    isSwatch = false
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.color === color &&
            item.size === size &&
            Boolean(item.isSwatch) === isSwatch
          )
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setOrderNote('');
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (customer) {
        fetch('/api/auth/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ wishlist: next }),
        }).catch(() => {});
      }
      return next;
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) =>
      sum + (item.unitPrice + (item.includeRugPad ? rugPadPriceUsd : 0)) * item.quantity,
    0
  );

  const formatPrice = (price: number) => {
    const active = currencies.find((c) => c.code === currency) || currencies[0] || DEFAULT_CURRENCIES[0];
    const isWholeCurrency = active.rateFromUsd >= 10 || active.code === 'INR';
    const converted = isWholeCurrency ? Math.round(price * active.rateFromUsd) : Number((price * active.rateFromUsd).toFixed(2));
    const decimals = isWholeCurrency ? 0 : 2;
    const numberLocale = active.code === 'INR' ? 'en-IN' : 'en-US';
    return `${active.symbol}${converted.toLocaleString(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        wishlist,
        toggleWishlist,
        addToCart,
        updateQty,
        toggleRugPad,
        removeFromCart,
        clearCart,
        orderNote,
        setOrderNote,
        cartCount,
        cartSubtotal,
        currencies,
        languages,
        policies,
        navCategories,
        footerConfig,
        announcementText,
        commerceConfig,
        customTranslations,
        siteMedia,
        rugPadPriceUsd,
        swatchPriceUsd,
        currency,
        setCurrency,
        language,
        setLanguage,
        refreshStoreSettings,
        refreshSiteChrome,
        customer,
        customerLoaded,
        refreshCustomer,
        logoutCustomer,
        t: (key: TranslationKey) => translate(language, key, customTranslations),
        formatPrice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
