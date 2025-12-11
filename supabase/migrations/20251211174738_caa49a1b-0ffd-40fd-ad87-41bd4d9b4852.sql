-- Add parent_comment_id column to support nested comments (replies)
ALTER TABLE public.post_comments 
ADD COLUMN parent_comment_id UUID REFERENCES public.post_comments(id) ON DELETE CASCADE;

-- Create index for faster query of replies
CREATE INDEX idx_post_comments_parent ON public.post_comments(parent_comment_id);

-- Create index for faster query by post_id
CREATE INDEX idx_post_comments_post_id ON public.post_comments(post_id);