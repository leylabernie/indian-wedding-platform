import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LogOut, ShoppingBag, Heart } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import MobileSearch from '@/components/MobileSearch';
import client from '@/client';
import { cn } from '@/lib/utils';

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

type Category = { name: string; href: string; count?: number };

const defaultVendorCategories: Category[] = [
  { name: 'Venues', href: '/vendors?category=venues' },
  { name: 'Photographers', href: '/vendors?category=photographers' },
  { name: 'Makeup Artists', href: '/vendors?category=makeup-artists' },
  { name: 'Decorators', href: '/vendors?category=decorators' },
  { name: 'Caterers', href: '/vendors?category=caterers' },
];

const defaultProductCategories: Category[] = [
  { name: 'Bridal Wear', href: '/products?category=bridal-wear' },
  { name: 'Groom Wear', href: '/products?category=groom-wear' },
  { name: 'Jewelry', href: '/products?category=jewelry' },
  { name: 'Decorations', href: '/products?category=decorations' },
  { name: 'Gifts', href: '/products?category=gifts' },
];

const MobileMenu: React.FC<Props> = ({ open, onOpenChange }) => {
  const [vendorsOpen, setVendorsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [planningOpen, setPlanningOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [vendorCategories, setVendorCategories] = useState<Category[]>(defaultVendorCategories);
  const [productCategories, setProductCategories] = useState<Category[]>(defaultProductCategories);

  const startX = useRef<number | null>(null);
  const currentX = useRef(0);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    setIsOnline(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const [vcats, pcats] = await Promise.all([
          client.vendor.listCategories(),
          client.product.listCategories(),
        ]);
        if (!active) return;
        const v = (vcats?.categories ?? vcats)?.map((c: any) => ({ name: c.name ?? c, href: `/vendors?category=${encodeURIComponent((c.slug ?? c.name ?? c).toString().toLowerCase())}`, count: c.count })) as Category[];
        const p = (pcats?.categories ?? pcats)?.map((c: any) => ({ name: c.name ?? c, href: `/products?category=${encodeURIComponent((c.slug ?? c.name ?? c).toString().toLowerCase())}`, count: c.count })) as Category[];
        if (v?.length) setVendorCategories(v);
        if (p?.length) setProductCategories(p);
      } catch {}
    })();
    return () => { active = false };
  }, [open]);

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (startX.current == null) return;
    currentX.current = e.touches[0].clientX;
    const dx = startX.current - currentX.current;
    if (dx < 0 && panelRef.current) {
      const t = Math.max(dx, -300);
      panelRef.current.style.transform = `translateX(${t}px)`;
    }
  };

  const onTouchEnd = () => {
    if (startX.current == null) return;
    const dx = startX.current - currentX.current;
    if (dx < -80) onOpenChange(false);
    if (panelRef.current) panelRef.current.style.transform = '';
    startX.current = null;
    currentX.current = 0;
  };

  const isAuthenticated = false;

  const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link
      to={to}
      onClick={() => onOpenChange(false)}
      className="flex items-center justify-between h-11 min-h-[44px] px-4 rounded-md text-gray-800 hover:bg-gray-100"
    >
      <span className="text-base">{children}</span>
      <span className="text-xs text-gray-400">›</span>
    </Link>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'mobile-menu fixed right-0 top-0 h-dvh w-[86vw] max-w-sm translate-x-0 translate-y-0 left-auto p-0 border-0 rounded-none shadow-xl data-[state=open]:mobile-menu-open',
          'overscroll-contain outline-none'
        )}
      >
        <div
          id="mobile-menu-panel"
          ref={panelRef}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          className="flex h-full flex-col bg-white"
        >
          <div className="p-4 pb-2 border-b">
            <MobileSearch onResultClick={() => onOpenChange(false)} />
            {!isOnline && (
              <div className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">You are offline. Showing cached content.</div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
            <NavLink to="/">Home</NavLink>

            <Collapsible open={vendorsOpen} onOpenChange={setVendorsOpen}>
              <CollapsibleTrigger asChild>
                <button
                  aria-expanded={vendorsOpen}
                  className="w-full flex items-center justify-between h-11 min-h-[44px] px-4 rounded-md text-gray-800 hover:bg-gray-100"
                >
                  <span className="text-base">Vendors</span>
                  <ChevronDown className={cn('h-5 w-5 transition-transform', vendorsOpen && 'rotate-180')} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="accordion-content">
                <div className="pl-2 pr-1">
                  <ul className="py-1">
                    {vendorCategories.map((c) => (
                      <li key={c.name}>
                        <Link to={c.href} onClick={() => onOpenChange(false)} className="flex items-center justify-between px-4 py-3 rounded-md hover:bg-gray-50">
                          <span>{c.name}</span>
                          {typeof c.count === 'number' && (
                            <span className="ml-3 rounded-full bg-gray-100 text-gray-700 text-xs px-2 py-0.5">{c.count}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-1">
                      <Link to="/vendors" onClick={() => onOpenChange(false)} className="flex items-center justify-between px-4 py-3 rounded-md text-sage-700">
                        <span>View All Vendors</span>
                        <span className="text-xs">→</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={productsOpen} onOpenChange={setProductsOpen}>
              <CollapsibleTrigger asChild>
                <button
                  aria-expanded={productsOpen}
                  className="w-full flex items-center justify-between h-11 min-h-[44px] px-4 rounded-md text-gray-800 hover:bg-gray-100"
                >
                  <span className="text-base">Products</span>
                  <ChevronDown className={cn('h-5 w-5 transition-transform', productsOpen && 'rotate-180')} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="accordion-content">
                <div className="pl-2 pr-1">
                  <div className="px-4 py-2 text-sm text-gray-600">Popular</div>
                  <ul className="pb-1">
                    {productCategories.map((c) => (
                      <li key={c.name}>
                        <Link to={c.href} onClick={() => onOpenChange(false)} className="flex items-center justify-between px-4 py-3 rounded-md hover:bg-gray-50">
                          <span>{c.name}</span>
                          {typeof c.count === 'number' && (
                            <span className="ml-3 rounded-full bg-gray-100 text-gray-700 text-xs px-2 py-0.5">{c.count}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-1">
                      <Link to="/products" onClick={() => onOpenChange(false)} className="flex items-center justify-between px-4 py-3 rounded-md text-dusty-rose-700">
                        <span>Shop All Products</span>
                        <span className="text-xs">→</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <NavLink to="/inspiration">Inspiration</NavLink>

            <Collapsible open={planningOpen} onOpenChange={setPlanningOpen}>
              <CollapsibleTrigger asChild>
                <button
                  aria-expanded={planningOpen}
                  className="w-full flex items-center justify-between h-11 min-h-[44px] px-4 rounded-md text-gray-800 hover:bg-gray-100"
                >
                  <span className="text-base">Planning Tools</span>
                  <ChevronDown className={cn('h-5 w-5 transition-transform', planningOpen && 'rotate-180')} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="accordion-content">
                <div className="pl-2 pr-1">
                  <ul>
                    <li><NavLink to="/planning?tool=checklist">Checklist</NavLink></li>
                    <li><NavLink to="/planning?tool=budget">Budget Tracker</NavLink></li>
                    <li><NavLink to="/planning?tool=guests">Guest List</NavLink></li>
                    <li><NavLink to="/planning?tool=timeline">Timeline</NavLink></li>
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <div className="h-px bg-gray-200 my-2" />

            {isAuthenticated ? (
              <div className="space-y-1">
                <div className="px-4 py-2 text-sm text-gray-600">My Account</div>
                <NavLink to="/account/profile">Profile</NavLink>
                <NavLink to="/account/orders">Orders</NavLink>
                <NavLink to="/wishlist"><span className="flex items-center gap-2"><Heart className="h-4 w-4" /> Wishlist</span></NavLink>
                <Link to="#" onClick={() => onOpenChange(false)} className="flex items-center gap-2 h-11 min-h-[44px] px-4 text-red-600">
                  <LogOut className="h-4 w-4" /> Sign Out
                </Link>
              </div>
            ) : (
              <div className="px-4 py-3 space-y-3">
                <div className="text-sm text-gray-700">Join for faster checkout and saved favorites</div>
                <div className="flex gap-2">
                  <Link to="#" onClick={() => onOpenChange(false)} className="flex-1 h-11 rounded-md bg-sage-600 text-white flex items-center justify-center">Sign Up</Link>
                  <Link to="#" onClick={() => onOpenChange(false)} className="flex-1 h-11 rounded-md border border-gray-300 text-gray-800 flex items-center justify-center">Sign In</Link>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ShoppingBag className="h-4 w-4" /> Guest checkout available
                </div>
              </div>
            )}
          </div>

          <div className="p-3 border-t text-xs text-gray-500 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/wishlist" onClick={() => onOpenChange(false)} className="flex items-center gap-1 h-9 rounded-md px-3 bg-gray-100 text-gray-800"><Heart className="h-4 w-4" /> Saved</Link>
              <Link to="/cart" onClick={() => onOpenChange(false)} className="flex items-center gap-1 h-9 rounded-md px-3 bg-gray-100 text-gray-800"><ShoppingBag className="h-4 w-4" /> Cart</Link>
            </div>
            <div className="opacity-70">Made with ❤️</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default React.memo(MobileMenu);
