
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

const AdminVanEdit = () => {
  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Édition de Camping-car</CardTitle>
          <CardDescription>
            Cette fonctionnalité sera implémentée dans une prochaine version.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            L'éditeur de camping-cars sera développé ultérieurement. Il permettra la modification complète des détails, 
            des équipements, des disponibilités et des tarifs des vans.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminVanEdit;
