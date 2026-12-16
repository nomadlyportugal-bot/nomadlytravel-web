
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Star } from 'lucide-react';

interface TestimonialCardProps {
  testimonial: {
    id: string;
    name: string;
    avatar: string;
    content: string;
    rating: number;
  };
}

const TestimonialCard = ({ testimonial }: TestimonialCardProps) => {
  return (
    <Card className="border-nomadly-warm-beige bg-nomadly-off-white hover:shadow-md transition-shadow duration-300 h-full">
      <CardContent className="p-6">
        <div className="mb-4 flex justify-between items-center">
          <div className="flex items-center">
            <Avatar className="h-10 w-10 mr-3">
              <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
              <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
            </Avatar>
            <span className="font-medium text-nomadly-soft-gray">{testimonial.name}</span>
          </div>
          <div className="flex">
            {Array(testimonial.rating).fill(0).map((_, index) => (
              <Star key={index} className="h-4 w-4 fill-nomadly-green text-nomadly-green" />
            ))}
          </div>
        </div>
        
        <blockquote className="text-nomadly-soft-gray/80 italic">
          "{testimonial.content}"
        </blockquote>
      </CardContent>
    </Card>
  );
};

export default TestimonialCard;
