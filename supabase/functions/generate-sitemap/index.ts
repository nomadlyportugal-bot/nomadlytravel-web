import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/xml; charset=utf-8',
};

const BASE_URL = 'https://nomadly.lovable.app';

// Pages statiques avec leurs priorités et fréquences de mise à jour
// Pages statiques optimisées pour SEO - Mots clés prioritaires
const staticPages = [
  // Pages principales - Priorité maximale pour mots-clés cibles
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans', priority: '1.0', changefreq: 'daily' },
  // Pages géographiques SEO - Priorité maximale
  { path: '/campervans/algarve', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans/lisbonne', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans/porto', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans/faro', priority: '1.0', changefreq: 'daily' },
  { path: '/campervans/lagos', priority: '1.0', changefreq: 'daily' },
  // Pages SEO thématiques - Priorité maximale
  { path: '/location-entre-particuliers', priority: '1.0', changefreq: 'daily' },
  { path: '/location-camping-car-pas-cher', priority: '1.0', changefreq: 'daily' },
  { path: '/road-trip-portugal', priority: '1.0', changefreq: 'weekly' },
  // Pages secondaires importantes
  { path: '/itineraries', priority: '0.9', changefreq: 'daily' },
  { path: '/become-owner', priority: '0.9', changefreq: 'weekly' },
  { path: '/faq', priority: '0.8', changefreq: 'monthly' },
  { path: '/community', priority: '0.7', changefreq: 'hourly' },
  { path: '/guides', priority: '0.7', changefreq: 'weekly' },
  // Pages informatives
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.5', changefreq: 'monthly' },
  // Pages légales
  { path: '/terms', priority: '0.2', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.2', changefreq: 'yearly' },
  { path: '/cookies', priority: '0.2', changefreq: 'yearly' },
  { path: '/legal', priority: '0.2', changefreq: 'yearly' },
];

// Langues supportées pour hreflang
const SUPPORTED_LANGUAGES = ['fr', 'pt', 'en', 'es'];

function formatDate(date: string | null): string {
  if (!date) return new Date().toISOString().split('T')[0];
  return new Date(date).toISOString().split('T')[0];
}

function generateUrlEntry(loc: string, lastmod: string, changefreq: string, priority: string, images?: { url: string; title?: string }[]): string {
  let imageXml = '';
  if (images && images.length > 0) {
    imageXml = images.slice(0, 5).map(img => `
    <image:image>
      <image:loc>${escapeXml(img.url)}</image:loc>
      ${img.title ? `<image:title>${escapeXml(img.title)}</image:title>` : ''}
    </image:image>`).join('');
  }
  
  return `
  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imageXml}
  </url>`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Generating dynamic sitemap with image support...');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const today = formatDate(null);
    
    // Générer les entrées pour les pages statiques
    const staticEntries = staticPages.map(page => 
      generateUrlEntry(`${BASE_URL}${page.path}`, today, page.changefreq, page.priority)
    ).join('');

    // Récupérer les camping-cars actifs avec leurs photos
    const { data: campervans, error: campervansError } = await supabase
      .from('campervans')
      .select('id, name, brand, model, main_photo_url, updated_at')
      .eq('is_active', true)
      .eq('owner_verified', true);

    if (campervansError) {
      console.error('Error fetching campervans:', campervansError);
    }

    const campervanEntries = (campervans || []).map(campervan => {
      const images = campervan.main_photo_url 
        ? [{ url: campervan.main_photo_url, title: `${campervan.brand} ${campervan.model} - ${campervan.name}` }]
        : [];
      return generateUrlEntry(
        `${BASE_URL}/campervans/${campervan.id}`,
        formatDate(campervan.updated_at),
        'weekly',
        '0.8',
        images
      );
    }).join('');

    console.log(`Added ${campervans?.length || 0} campervans to sitemap`);

    // Récupérer les itinéraires publics avec couverture
    const { data: itineraries, error: itinerariesError } = await supabase
      .from('itineraries')
      .select('id, title, cover_photo_url, updated_at')
      .eq('is_public', true);

    if (itinerariesError) {
      console.error('Error fetching itineraries:', itinerariesError);
    }

    const itineraryEntries = (itineraries || []).map(itinerary => {
      const images = itinerary.cover_photo_url
        ? [{ url: itinerary.cover_photo_url, title: itinerary.title }]
        : [];
      return generateUrlEntry(
        `${BASE_URL}/itineraries/${itinerary.id}`,
        formatDate(itinerary.updated_at),
        'weekly',
        '0.7',
        images
      );
    }).join('');

    console.log(`Added ${itineraries?.length || 0} itineraries to sitemap`);

    // Récupérer les posts de la communauté
    const { data: posts, error: postsError } = await supabase
      .from('community_posts')
      .select('id, title, photos_urls, updated_at')
      .eq('is_moderated', false)
      .eq('is_flagged', false)
      .order('created_at', { ascending: false })
      .limit(500);

    if (postsError) {
      console.error('Error fetching posts:', postsError);
    }

    const postEntries = (posts || []).map(post => {
      const images = post.photos_urls && post.photos_urls.length > 0
        ? [{ url: post.photos_urls[0], title: post.title || 'Post communauté Nomadly' }]
        : [];
      return generateUrlEntry(
        `${BASE_URL}/community/posts/${post.id}`,
        formatDate(post.updated_at),
        'daily',
        '0.6',
        images
      );
    }).join('');

    console.log(`Added ${posts?.length || 0} community posts to sitemap`);

    // Récupérer les guides publiés
    const { data: guides, error: guidesError } = await supabase
      .from('guides')
      .select('id, title, image_url, updated_at')
      .eq('is_published', true);

    if (guidesError) {
      console.error('Error fetching guides:', guidesError);
    }

    const guideEntries = (guides || []).map(guide => {
      const images = guide.image_url
        ? [{ url: guide.image_url, title: guide.title }]
        : [];
      return generateUrlEntry(
        `${BASE_URL}/guides/${guide.id}`,
        formatDate(guide.updated_at),
        'monthly',
        '0.7',
        images
      );
    }).join('');

    console.log(`Added ${guides?.length || 0} guides to sitemap`);

    // Construire le sitemap XML complet avec support images
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${staticEntries}
${campervanEntries}
${itineraryEntries}
${postEntries}
${guideEntries}
</urlset>`;

    const totalUrls = staticPages.length + 
      (campervans?.length || 0) + 
      (itineraries?.length || 0) + 
      (posts?.length || 0) +
      (guides?.length || 0);

    console.log(`Sitemap generated successfully with ${totalUrls} URLs`);

    return new Response(sitemap, {
      headers: {
        ...corsHeaders,
        'Cache-Control': 'public, max-age=3600, s-maxage=7200',
      },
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
