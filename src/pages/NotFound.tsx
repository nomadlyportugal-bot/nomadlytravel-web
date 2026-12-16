
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Home, User } from 'lucide-react';

const NotFound = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-nomadly-background px-4 py-12">
      <div className="text-center max-w-md mx-auto">
        <h1 className="text-6xl md:text-7xl font-bold text-nomadly-orange mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4 text-nomadly-text">Page non trouvée</h2>
        <p className="text-nomadly-text-light mb-8 text-center">
          Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild variant="default" className="gap-2">
            <Link to="/">
              <Home className="h-5 w-5" />
              Retour à l'accueil
            </Link>
          </Button>
          {user && (
            <Button asChild variant="outline" className="gap-2">
              <Link to="/dashboard">
                <User className="h-5 w-5" />
                Mon tableau de bord
              </Link>
            </Button>
          )}
        </div>
        <Button asChild variant="link" className="mt-6 text-nomadly-orange hover:text-nomadly-orange-hover">
          <Link to="/" className="flex items-center">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retourner à la navigation
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
