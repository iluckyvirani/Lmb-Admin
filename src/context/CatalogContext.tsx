import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_SERVICES,
  slugify,
  type AdminCategory,
  type AdminProduct,
  type AdminService,
  type PublishStatus,
} from "@/data/catalog";
import { apiRequest, hydrateCatalog } from "@/lib/hydrate";
import { useAuth } from "@/context/AuthContext";

type CatalogContextValue = {
  products: AdminProduct[];
  services: AdminService[];
  categories: AdminCategory[];
  loading: boolean;
  getProduct: (id: string) => AdminProduct | undefined;
  getService: (id: string) => AdminService | undefined;
  saveProduct: (
    product: Omit<AdminProduct, "id"> & { id?: string },
  ) => Promise<string>;
  saveService: (service: Omit<AdminService, "id"> & { id?: string }) => string;
  setProductStatus: (id: string, status: PublishStatus) => void;
  setProductFeatured: (id: string, featured: boolean) => void;
  setServiceStatus: (id: string, status: PublishStatus) => void;
  setServiceFeatured: (id: string, featured: boolean) => void;
  toggleCategoryVisible: (id: string) => void;
  addCategory: (input: {
    label: string;
    kind: "product" | "service";
  }) => void;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [products, setProducts] = useState<AdminProduct[]>(SEED_PRODUCTS);
  const [services, setServices] = useState<AdminService[]>(SEED_SERVICES);
  const [categories, setCategories] =
    useState<AdminCategory[]>(SEED_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    void hydrateCatalog()
      .then((data) => {
        // Merge rather than replace: a product/category created while this
        // initial fetch was still in flight must survive being applied here,
        // or it silently vanishes even though the write already succeeded.
        if (data.products.length) {
          setProducts((prev) => {
            const serverIds = new Set(data.products.map((p) => p.id));
            const localOnly = prev.filter((p) => !serverIds.has(p.id));
            return [...data.products, ...localOnly];
          });
        }
        if (data.services.length) setServices(data.services);
        if (data.categories.length) {
          setCategories((prev) => {
            const serverSlugs = new Set(data.categories.map((c) => c.slug));
            const localOnlyProduct = prev.filter(
              (c) => c.kind === "product" && !serverSlugs.has(c.slug),
            );
            return [
              ...data.categories,
              ...localOnlyProduct,
              ...prev.filter((c) => c.kind === "service"),
            ];
          });
        }
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
    // Depend on the identity (id), not the `user` object reference — AuthContext
    // sets `user` twice on load (cached copy, then the verified /auth/me result),
    // and re-keying on the object would re-fetch and clobber any edit made in between.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const getProduct = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products],
  );
  const getService = useCallback(
    (id: string) => services.find((s) => s.id === id),
    [services],
  );

  const saveProduct: CatalogContextValue["saveProduct"] = useCallback(
    async (input) => {
      const images =
        input.images?.filter(Boolean).length
          ? input.images.filter(Boolean)
          : input.image
            ? [input.image]
            : [];

      const apiPayload = {
        title: input.title,
        vendorId: input.vendorId,
        category: input.category,
        subcategory: input.subcategory || undefined,
        price: Number(input.price) || 0,
        mrp: Number(input.mrp) || 0,
        stock: Number(input.stock) || 0,
        status: input.status,
        featured: input.featured,
        images,
        description: input.description?.trim() || "",
        tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean),
        specs: input.specs ?? {},
        deliveryDaysMin: Number(input.deliveryDaysMin) || 2,
        deliveryDaysMax: Number(input.deliveryDaysMax) || 5,
        codAvailable: input.codAvailable !== false,
        rating: Math.min(5, Math.max(0, Number(input.rating) || 4.5)),
      };

      let saved: AdminProduct | null = null;
      if (input.vendorId) {
        try {
          const res = input.id
            ? await apiRequest<{ product: Record<string, unknown> }>(
                `/admin/products/${input.id}`,
                { method: "PATCH", body: apiPayload },
              )
            : await apiRequest<{ product: Record<string, unknown> }>(
                "/admin/products",
                { method: "POST", body: apiPayload },
              );
          const p = res.product;
          saved = {
            id: String(p.id),
            title: String(p.title),
            slug: String(p.slug),
            vendor: String(p.vendorName ?? input.vendor),
            vendorId: String(p.vendorId ?? input.vendorId ?? ""),
            category: String(p.category),
            subcategory: String(p.subcategory ?? ""),
            price: Number(p.price),
            mrp: Number(p.mrp),
            stock: Number(p.stock),
            status: input.status,
            featured: Boolean(p.featured),
            images: Array.isArray(p.images) ? (p.images as string[]) : images,
            image: (Array.isArray(p.images) ? (p.images as string[])[0] : images[0]) || "",
            description: String(p.description ?? ""),
            tags: Array.isArray(p.tags) ? (p.tags as string[]) : apiPayload.tags,
            specs: (p.specs as Record<string, string>) ?? apiPayload.specs,
            deliveryDaysMin: Number(p.deliveryDaysMin ?? apiPayload.deliveryDaysMin),
            deliveryDaysMax: Number(p.deliveryDaysMax ?? apiPayload.deliveryDaysMax),
            codAvailable: p.codAvailable !== false,
            rating: Number(p.rating ?? apiPayload.rating),
          };
        } catch {
          /* fall back to local-only save below */
        }
      }

      const id = saved?.id ?? input.id ?? `p-${Date.now()}`;
      const next: AdminProduct = saved ?? {
        id,
        title: input.title,
        slug: input.slug || slugify(input.title),
        vendor: input.vendor,
        vendorId: input.vendorId,
        category: input.category,
        subcategory: input.subcategory ?? "",
        price: Number(input.price) || 0,
        mrp: Number(input.mrp) || 0,
        stock: Number(input.stock) || 0,
        status: input.status,
        featured: input.featured,
        images,
        image: images[0] || "",
        description: input.description?.trim() || "",
        tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean),
        specs: input.specs ?? {},
        deliveryDaysMin: Number(input.deliveryDaysMin) || 2,
        deliveryDaysMax: Number(input.deliveryDaysMax) || 5,
        codAvailable: input.codAvailable !== false,
        rating: Math.min(5, Math.max(0, Number(input.rating) || 4.5)),
      };
      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === (input.id ?? id));
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      return id;
    },
    [],
  );

  const saveService: CatalogContextValue["saveService"] = useCallback(
    (input) => {
      const id = input.id ?? `s-${Date.now()}`;
      const images =
        (input.images?.filter(Boolean).length
          ? input.images.filter(Boolean)
          : input.image
            ? [input.image]
            : []) ?? [];
      const next: AdminService = {
        id,
        title: input.title,
        slug: input.slug || slugify(input.title),
        partner: input.partner || "Luxury Wedding Official Store",
        category: input.category,
        priceFrom: Number(input.priceFrom) || 0,
        durationHours: Number(input.durationHours) || 1,
        bookingLeadDays: Number(input.bookingLeadDays) || 7,
        status: input.status,
        featured: input.featured,
        images,
        image: images[0] || "",
        description: input.description?.trim() || "",
        details: input.details?.trim() || "",
        includes: (input.includes ?? []).map((x) => x.trim()).filter(Boolean),
        locationCoverage: (input.locationCoverage ?? [])
          .map((x) => x.trim())
          .filter(Boolean),
        rating: Math.min(5, Math.max(0, Number(input.rating) || 4.8)),
      };
      setServices((prev) => {
        const idx = prev.findIndex((s) => s.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      return id;
    },
    [],
  );

  const setProductStatus = useCallback((id: string, status: PublishStatus) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p)),
    );
    void apiRequest(`/admin/products/${id}`, {
      method: "PATCH",
      body: { status },
    }).catch(() => undefined);
  }, []);

  const setProductFeatured = useCallback((id: string, featured: boolean) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, featured } : p)),
    );
    void apiRequest(`/admin/products/${id}`, {
      method: "PATCH",
      body: { featured },
    }).catch(() => undefined);
  }, []);

  const setServiceStatus = useCallback((id: string, status: PublishStatus) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s)),
    );
  }, []);

  const setServiceFeatured = useCallback((id: string, featured: boolean) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, featured } : s)),
    );
  }, []);

  const toggleCategoryVisible = useCallback(
    (id: string) => {
      const current = categories.find((c) => c.id === id);
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c)),
      );
      if (current?.kind === "product") {
        void apiRequest(`/admin/categories/${current.slug}`, {
          method: "PATCH",
          body: { visible: !current.visible },
        }).catch(() => undefined);
      }
    },
    [categories],
  );

  const addCategory = useCallback(
    (input: { label: string; kind: "product" | "service" }) => {
      const label = input.label.trim();
      if (!label) return;
      const slug = slugify(label);
      setCategories((prev) => [
        {
          id: input.kind === "product" ? slug : `c-${Date.now()}`,
          label,
          slug,
          kind: input.kind,
          visible: true,
          count: 0,
        },
        ...prev,
      ]);
      if (input.kind === "product") {
        void apiRequest("/admin/categories", {
          method: "POST",
          body: { slug, label },
        }).catch(() => undefined);
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      products,
      services,
      categories,
      loading,
      getProduct,
      getService,
      saveProduct,
      saveService,
      setProductStatus,
      setProductFeatured,
      setServiceStatus,
      setServiceFeatured,
      toggleCategoryVisible,
      addCategory,
    }),
    [
      products,
      services,
      categories,
      loading,
      getProduct,
      getService,
      saveProduct,
      saveService,
      setProductStatus,
      setProductFeatured,
      setServiceStatus,
      setServiceFeatured,
      toggleCategoryVisible,
      addCategory,
    ],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}
