import { useState } from "react";
import { cn } from "@/lib/utils";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean; // For above-the-fold images (LCP)
  className?: string;
  fallback?: string;
  onError?: () => void;
}

const OptimizedImage = ({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  fallback = "/placeholder.svg",
  onError,
}: OptimizedImageProps) => {
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  return (
    <img
      src={hasError ? fallback : src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : undefined}
      onError={handleError}
      className={cn(className)}
    />
  );
};

export default OptimizedImage;
