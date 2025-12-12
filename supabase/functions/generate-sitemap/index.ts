import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/xml; charset=utf-8',
};

const BASE_URL = 'https://nomadly.lovable.app';

// Pages statiques avec leurs priorités et fréquences de mise à jour
const staticPages = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans', priority: '0.9', changefreq: 'daily' },
  { path: '/itineraries', priority: '0.8', changefreq: 'daily' },
  { path: '/community', priority: '0.8', changefreq: 'hourly' },
  { path: '/guides', priority: '0.7', changefreq: 'weekly' },
  { path: '/faq', priority: '0.7', changefreq: 'monthly' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.6', changefreq: 'monthly' },
  { path: '/become-owner', priority: '0.8', changefreq: 'weekly' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { path: '/cookies', priority: '0.3', changefreq: 'yearly' },
  { path: '/legal', priority: '0.3', changefreq: 'yearly' },
  { path: '/auth', priority: '0.5', changefreq: 'monthly' },
];

function formatDate(date: string | null): string {
  if (!date) return new Date().toISOString().split('T')[0];
  return new Date(date).toISOString().split('T')[0];
}

function generateUrlEntry(loc: string, lastmod: string, changefreq: string, priority: string): string {
  return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Generating dynamic sitemap...');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const today = formatDate(null);
    
    // Générer les entrées pour les pages statiques
    const staticEntries = staticPages.map(page => 
      generateUrlEntry(`${BASE_URL}${page.path}`, today, page.changefreq, page.priority)
    ).join('');

    // Récupérer les camping-cars actifs et vérifiés
    const { data: campervans, error: campervansError } = await supabase
      .from('campervans')
      .select('id, updated_at')
      .eq('is_active', true)
      .eq('owner_verified', true);

    if (campervansError) {
      console.error('Error fetching campervans:', campervansError);
    }

    const campervanEntries = (campervans || []).map(campervan =>
      generateUrlEntry(
        `${BASE_URL}/campervans/${campervan.id}`,
        formatDate(campervan.updated_at),
        'weekly',
        '0.8'
      )
    ).join('');

    console.log(`Added ${campervans?.length || 0} campervans to sitemap`);

    // Récupérer les itinéraires publics
    const { data: itineraries, error: itinerariesError } = await supabase
      .from('itineraries')
      .select('id, updated_at')
      .eq('is_public', true);

    if (itinerariesError) {
      console.error('Error fetching itineraries:', itinerariesError);
    }

    const itineraryEntries = (itineraries || []).map(itinerary =>
      generateUrlEntry(
        `${BASE_URL}/itineraries/${itinerary.id}`,
        formatDate(itinerary.updated_at),
        'weekly',
        '0.7'
      )
    ).join('');

    console.log(`Added ${itineraries?.length || 0} itineraries to sitemap`);

    // Récupérer les posts de la communauté (non modérés/flagged)
    const { data: posts, error: postsError } = await supabase
      .from('community_posts')
      .select('id, updated_at')
      .eq('is_moderated', false)
      .eq('is_flagged', false);

    if (postsError) {
      console.error('Error fetching posts:', postsError);
    }

    const postEntries = (posts || []).map(post =>
      generateUrlEntry(
        `${BASE_URL}/community/post/${post.id}`,
        formatDate(post.updated_at),
        'daily',
        '0.6'
      )
    ).join('');

    console.log(`Added ${posts?.length || 0} community posts to sitemap`);

    // Récupérer les profils publics de la communauté
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, updated_at')
      .is('deleted_at', null)
      .eq('is_suspended', false);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
    }

    const profileEntries = (profiles || []).map(profile =>
      generateUrlEntry(
        `${BASE_URL}/community/profile/${profile.id}`,
        formatDate(profile.updated_at),
        'weekly',
        '0.5'
      )
    ).join('');

    console.log(`Added ${profiles?.length || 0} profiles to sitemap`);

    // Construire le sitemap XML complet
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${staticEntries}
${campervanEntries}
${itineraryEntries}
${postEntries}
${profileEntries}
</urlset>`;

    const totalUrls = staticPages.length + 
      (campervans?.length || 0) + 
      (itineraries?.length || 0) + 
      (posts?.length || 0) + 
      (profiles?.length || 0);

    console.log(`Sitemap generated successfully with ${totalUrls} URLs`);

    return new Response(sitemap, {
      headers: corsHeaders,
      status: 200,
    });

  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${BASE_URL}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`,
      {
        headers: corsHeaders,
        status: 200,
      }
    );
  }
});
