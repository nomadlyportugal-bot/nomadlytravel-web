
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <Card className="border-nomadly-warm-beige bg-nomadly-off-white hover:shadow-md transition-shadow duration-300 h-full">
      <CardContent className="p-6 flex flex-col items-center text-center">
        <div className="mb-4 rounded-full bg-nomadly-light-green/20 p-3 w-16 h-16 flex items-center justify-center">
          {icon}
        </div>
        <h3 className="text-xl font-medium text-nomadly-soft-gray mb-3">{title}</h3>
        <p className="text-nomadly-soft-gray/80">{description}</p>
      </CardContent>
    </Card>
  );
};

export default FeatureCard;
