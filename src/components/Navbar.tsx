import { useState, useEffect, useMemo } from "react";
import { Menu, X } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { getNavLinks } from "@/lib/navigation-utils";
import { NavLinks } from "@/components/navbar/NavLinks";
import { UserMenu } from "@/components/navbar/UserMenu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const Navbar = () => {
  const { user } = useAuth();
  const { data: userRole } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  const isAdmin = userRole?.isAdmin || false;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isHomepage = location.pathname === "/";

  const navLinks = useMemo(
    () => getNavLinks(!!user, isOwner, isAdmin),
    [user, isOwner, isAdmin]
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Real-time notification listener for owners
  useEffect(() => {
    if (!user?.id || !isOwner) return;

    const channel = supabase
      .channel(`owner-notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const notification = payload.new as {
            type: string;
            title: string;
            content: string;
            link: string;
          };

          if (notification.type === "new_booking") {
            toast.success(notification.title, {
              description: notification.content,
              duration: 10000,
              action: {
                label: "Voir",
                onClick: () => navigate(notification.link),
              },
            });

            // Invalidate pending bookings count
            queryClient.invalidateQueries({
              queryKey: ["pending-owner-bookings-count", user.id],
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isOwner, navigate, queryClient]);

  return (
    <>
      <header
        className="sticky top-0 left-0 right-0 z-[101] bg-white border-b border-gray-200 h-11"
      >
        <nav className="container mx-auto px-4 h-full flex items-center justify-between">
          <Link to="/" className="text-base font-bold text-[#16a34a] flex items-center tracking-tighter">
            Nomadly
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-8">
            <NavLinks links={navLinks} />
          </ul>

          <div className="hidden md:flex items-center gap-2">
            <UserMenu user={user} isOwner={isOwner} />
          </div>

          {/* Mobile Menu Button - 44px minimum touch target */}
          <button
            className="md:hidden w-11 h-11 flex items-center justify-center text-gray-700"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      {/* Mobile Menu - Simple Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-[100] bg-white overflow-y-auto"
          style={{
            paddingTop: '44px',
            paddingBottom: 'env(safe-area-inset-bottom, 20px)',
          }}
        >
          <ul className="px-4 py-4 space-y-4">
            <NavLinks
              links={navLinks}
              isMobile
              onLinkClick={() => setIsMobileMenuOpen(false)}
            />
            <li className="pt-4 border-t border-gray-100">
              <UserMenu
                user={user}
                isOwner={isOwner}
                isMobile
                onActionClick={() => setIsMobileMenuOpen(false)}
              />
            </li>
          </ul>
        </div>
      )}
    </>
  );
};

export default Navbar;
