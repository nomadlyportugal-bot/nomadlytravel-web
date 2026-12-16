import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/toaster';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Menu, X, ChevronDown, User, LogOut, Home, Calendar, 
  Truck, DollarSign, Map, Settings, Users, Shield, 
  BarChart4, Database, LineChart, Phone, Mail, Clock, Instagram, Facebook, Twitter
} from 'lucide-react';

const Layout = () => {
  const { user, profile, isLoading, logout, userRole, isAdmin, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header avec le style Campanda */}
      <header className="bg-white border-b border-campanda-gray-medium sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4">
          {/* Barre info */}
          <div className="hidden md:flex justify-between py-2 text-sm border-b border-campanda-gray-medium">
            <div className="flex items-center space-x-4">
              <a href="tel:+33123456789" className="flex items-center text-campanda-text-light hover:text-campanda-primary">
                <Phone className="h-4 w-4 mr-1" />
                <span>01 23 45 67 89</span>
              </a>
              <a href="mailto:contact@nomadly.fr" className="flex items-center text-campanda-text-light hover:text-campanda-primary">
                <Mail className="h-4 w-4 mr-1" />
                <span>contact@nomadly.fr</span>
              </a>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-campanda-text-light">
                <Clock className="h-4 w-4 mr-1" />
                <span>Lun-Ven: 9h-18h</span>
              </div>
              <div className="flex space-x-2">
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary">
                  <Instagram className="h-4 w-4" />
                </a>
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary">
                  <Facebook className="h-4 w-4" />
                </a>
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary">
                  <Twitter className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
          
          {/* Barre de navigation principale */}
          <div className="py-4 flex justify-between items-center">
            <Link to="/" className="font-bold text-2xl flex items-center gap-1">
              <span className="text-campanda-primary">Nomadly</span>
            </Link>
            
            {/* Navigation Desktop */}
            <nav className="hidden md:flex space-x-6 items-center">
              <Link to="/vans" className="font-medium text-campanda-text hover:text-campanda-primary transition-colors">
                Louer un van
              </Link>
              <Link to="/itineraries" className="font-medium text-campanda-text hover:text-campanda-primary transition-colors">
                Itinéraires
              </Link>
              <Link to="/about" className="font-medium text-campanda-text hover:text-campanda-primary transition-colors">
                Comment ça marche
              </Link>
              
              {isLoading ? (
                <Button variant="ghost" disabled>
                  Chargement...
                </Button>
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="border-campanda-primary text-campanda-primary">
                      {profile?.full_name || user.email}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-white">
                    <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Mon profil</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem onClick={() => navigate('/dashboard')} className="cursor-pointer">
                      <Calendar className="mr-2 h-4 w-4" />
                      <span>Mes réservations</span>
                    </DropdownMenuItem>
                    
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Espace Propriétaire</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigate('/my-dashboard')} className="cursor-pointer">
                          <DollarSign className="mr-2 h-4 w-4" />
                          <span>Mes revenus</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/vans/add')} className="cursor-pointer">
                          <Truck className="mr-2 h-4 w-4" />
                          <span>Ajouter un véhicule</span>
                        </DropdownMenuItem>
                      </>
                    )}

                    {isSuperAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="flex items-center">
                          <Shield className="mr-2 h-4 w-4 text-red-500" />
                          Administration
                        </DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigate('/admin')} className="cursor-pointer">
                          <BarChart4 className="mr-2 h-4 w-4" />
                          <span>Dashboard Admin</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/admin/users')} className="cursor-pointer">
                          <Users className="mr-2 h-4 w-4" />
                          <span>Utilisateurs</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/admin/vans')} className="cursor-pointer">
                          <Truck className="mr-2 h-4 w-4" />
                          <span>Tous les véhicules</span>
                        </DropdownMenuItem>
                      </>
                    )}
                    
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Déconnexion</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex space-x-2">
                  <Button variant="outline" className="border-campanda-primary text-campanda-primary" asChild>
                    <Link to="/login">Connexion</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/register">Inscription</Link>
                  </Button>
                </div>
              )}
            </nav>
            
            {/* Menu mobile */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-white">
                <div className="flex items-center justify-between mb-6">
                  <Link to="/" className="font-bold text-2xl" onClick={() => setMobileMenuOpen(false)}>
                    <span className="text-campanda-primary">Nomadly</span>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                    <X className="h-6 w-6" />
                  </Button>
                </div>
                
                <div className="flex flex-col space-y-4">
                  <Link 
                    to="/vans" 
                    className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Truck className="mr-2 h-5 w-5 text-campanda-primary" />
                    Louer un van
                  </Link>
                  <Link 
                    to="/itineraries" 
                    className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Map className="mr-2 h-5 w-5 text-campanda-primary" />
                    Itinéraires
                  </Link>
                  <Link 
                    to="/about" 
                    className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Home className="mr-2 h-5 w-5 text-campanda-primary" />
                    Comment ça marche
                  </Link>
                  
                  <div className="border-t border-campanda-gray-medium my-4"></div>
                  
                  {user ? (
                    <>
                      <Link 
                        to="/profile" 
                        className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="mr-2 h-5 w-5 text-campanda-primary" />
                        Mon profil
                      </Link>
                      
                      <Link 
                        to="/dashboard" 
                        className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Calendar className="mr-2 h-5 w-5 text-campanda-primary" />
                        Mes réservations
                      </Link>
                      
                      {isAdmin && (
                        <>
                          <div className="border-t border-campanda-gray-medium my-4"></div>
                          <div className="px-4 py-1 text-sm font-medium text-campanda-text-light">
                            Espace Propriétaire
                          </div>
                          <Link 
                            to="/my-dashboard" 
                            className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <DollarSign className="mr-2 h-5 w-5 text-campanda-primary" />
                            Mes revenus
                          </Link>
                          <Link 
                            to="/vans/add" 
                            className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Truck className="mr-2 h-5 w-5 text-campanda-primary" />
                            Ajouter un véhicule
                          </Link>
                        </>
                      )}

                      {/* Options SuperAdmin */}
                      {isSuperAdmin && (
                        <>
                          <div className="border-t border-campanda-gray-medium my-4"></div>
                          <div className="px-4 py-1 text-sm font-medium flex items-center text-campanda-text-light">
                            <Shield className="mr-2 h-4 w-4 text-red-500" />
                            Administration
                          </div>
                          <Link 
                            to="/admin" 
                            className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <BarChart4 className="mr-2 h-5 w-5 text-campanda-primary" />
                            Dashboard Admin
                          </Link>
                          <Link 
                            to="/admin/users" 
                            className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Users className="mr-2 h-5 w-5 text-campanda-primary" />
                            Utilisateurs
                          </Link>
                          <Link 
                            to="/admin/vans" 
                            className="flex items-center px-4 py-2 hover:bg-campanda-primary-light rounded-lg"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <Truck className="mr-2 h-5 w-5 text-campanda-primary" />
                            Tous les véhicules
                          </Link>
                        </>
                      )}
                      
                      <Button 
                        variant="outline" 
                        className="w-full mt-4 border-campanda-primary text-campanda-primary"
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Déconnexion
                      </Button>
                    </>
                  ) : (
                    <div className="grid gap-2 grid-cols-2 mt-4">
                      <Button 
                        variant="outline" 
                        className="w-full border-campanda-primary text-campanda-primary" 
                        asChild
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Link to="/login">Connexion</Link>
                      </Button>
                      <Button 
                        className="w-full" 
                        asChild
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Link to="/register">Inscription</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer avec style Campanda */}
      <footer className="bg-campanda-gray border-t border-campanda-gray-medium">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-campanda-primary flex items-center gap-1">
                Nomadly
              </h3>
              <p className="text-campanda-text-light mb-4">
                Location de vans et camping-cars entre particuliers. Découvrez la liberté de voyager à votre rythme.
              </p>
              <div className="flex space-x-4 mt-4">
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-campanda-text-light hover:text-campanda-primary transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-4">Informations</h4>
              <ul className="space-y-2">
                <li><Link to="/about" className="text-campanda-text-light hover:text-campanda-primary transition-colors">À propos de nous</Link></li>
                <li><Link to="/faq" className="text-campanda-text-light hover:text-campanda-primary transition-colors">FAQ</Link></li>
                <li><Link to="/contact" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Contact</Link></li>
                <li><Link to="/blog" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Blog voyage</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-4">Destinations</h4>
              <ul className="space-y-2">
                <li><Link to="/vans?destination=cote-azur" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Côte d'Azur</Link></li>
                <li><Link to="/vans?destination=bretagne" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Bretagne</Link></li>
                <li><Link to="/vans?destination=alpes" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Alpes</Link></li>
                <li><Link to="/vans?destination=pyrenees" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Pyrénées</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-4">Légal</h4>
              <ul className="space-y-2">
                <li><Link to="/terms" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Conditions générales</Link></li>
                <li><Link to="/privacy" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Politique de confidentialité</Link></li>
                <li><Link to="/cookies" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Politique des cookies</Link></li>
                <li><Link to="/legal" className="text-campanda-text-light hover:text-campanda-primary transition-colors">Mentions légales</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-campanda-gray-medium mt-8 pt-8 text-center text-campanda-text-light">
            <p>© {new Date().getFullYear()} Nomadly. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

      {/* Toasts */}
      <Toaster />
    </div>
  );
};

export default Layout;
