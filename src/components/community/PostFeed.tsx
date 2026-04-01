import { useCommunityPosts } from "@/hooks/useCommunityPosts";
import { PostCard } from "./PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

interface PostFeedProps {
  filters?: {
    postType?: string;
    tags?: string[];
    authorId?: string;
    search?: string;
  };
}

export const PostFeed = ({ filters }: PostFeedProps) => {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useCommunityPosts(filters);
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, hasNextPage]);

  if (isLoading) {
    return (
      <div className="space-y-12">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-6 p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-2xl" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
            <Skeleton className="h-64 w-full rounded-[2.5rem]" />
          </div>
        ))}
      </div>
    );
  }

  const allPosts = data?.pages.flatMap((page) => page.posts) || [];

  if (allPosts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Aucun post trouvé</h3>
        <p className="text-muted-foreground">
          Soyez le premier à partager votre expérience !
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {allPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      
      {hasNextPage && (
        <div ref={ref} className="py-8">
          {isFetchingNextPage && (
            <div className="space-y-6 p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-2xl" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
              <Skeleton className="h-64 w-full rounded-[2.5rem]" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
