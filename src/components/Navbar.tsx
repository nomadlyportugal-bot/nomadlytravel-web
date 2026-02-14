import { useState, useEffect, useMemo } from "react";
import { Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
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
  const queryClient = useQueryClient();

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
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
          isScrolled ? "bg-background/95 backdrop-blur-md shadow-md" : "bg-background/80 backdrop-blur-sm"
        }`}
      >
        <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary hover:text-primary-hover transition-colors">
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
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-foreground touch-manipulation active:opacity-70 transition-opacity"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </header>

      {/* Mobile Menu - Outside header to avoid clipping */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-x-0 top-[64px] bottom-0 z-[999] bg-background border-t border-border overflow-y-auto"
          style={{ 
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 20px)',
          }}
        >
          <ul className="container mx-auto px-4 py-6 space-y-2">
            <NavLinks 
              links={navLinks} 
              isMobile 
              onLinkClick={() => setIsMobileMenuOpen(false)} 
            />
            <li className="pt-4 space-y-3 border-t border-border mt-4">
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
