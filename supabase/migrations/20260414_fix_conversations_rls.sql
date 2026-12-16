-- ============================================================
-- FIX: MISSING RLS POLICIES FOR CONVERSATIONS
-- ============================================================

-- 1. Policies for public.conversations
-- Allow authenticated users to create new conversations
DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
CREATE POLICY "Users can create conversations" ON public.conversations
FOR INSERT TO authenticated
WITH CHECK (true);

-- Allow participants to see the conversation metadata
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;
CREATE POLICY "Users can view their conversations" ON public.conversations
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.conversation_participants
    WHERE conversation_id = conversations.id AND user_id = auth.uid()
  )
);

-- 2. Policies for public.conversation_participants
-- Allow authenticated users to add participants (including themselves) to conversations
DROP POLICY IF EXISTS "Users can manage conversation participants" ON public.conversation_participants;
CREATE POLICY "Users can manage conversation participants" ON public.conversation_participants
FOR INSERT TO authenticated
WITH CHECK (true);

-- Ensure users can see who else is in the conversation
DROP POLICY IF EXISTS "Users can see conversation participants" ON public.conversation_participants;
CREATE POLICY "Users can see conversation participants" ON public.conversation_participants
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.conversation_participants AS cp
    WHERE cp.conversation_id = conversation_participants.conversation_id 
      AND cp.user_id = auth.uid()
  )
);
