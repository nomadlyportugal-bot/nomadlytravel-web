import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase environment variables for sitemap generation.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BASE_URL = 'https://nomadlytravel.com';

async function generateSitemap() {
  console.log('--- Generating Dynamic Sitemap ---');

  const staticPages = [
    '',
    '/campervans',
    '/itineraries',
    '/guides',
    '/become-owner',
    '/about',
    '/faq',
    '/sales',
    '/location-entre-particuliers',
    '/location-camping-car-pas-cher',
    '/road-trip-portugal'
  ];

  // 1. Fetch Campervans
  const { data: campervans } = await supabase.from('campervans').select('id').eq('is_active', true);
  
  // 2. Fetch Guides (all languages)
  const { data: guides } = await supabase.from('guides').select('slug, language').eq('is_published', true);
  
  // 3. Fetch Itineraries
  const { data: itineraries } = await supabase.from('itineraries').select('id');

  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  // Add static pages
  staticPages.forEach(page => {
    sitemap += `
  <url>
    <loc>${BASE_URL}${page}</loc>
    <changefreq>daily</changefreq>
    <priority>${page === '' ? '1.0' : '0.8'}</priority>
  </url>`;
  });

  // Add regional pages (the silos)
  const regions = ['algarve', 'lisbonne', 'porto', 'faro', 'lagos'];
  regions.forEach(region => {
    sitemap += `
  <url>
    <loc>${BASE_URL}/campervans/${region}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`;
  });

  // Add Campervans
  campervans?.forEach(van => {
    sitemap += `
  <url>
    <loc>${BASE_URL}/campervans/${van.id}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
  });

  // Add Guides (The Content War Machine)
  guides?.forEach(guide => {
    sitemap += `
  <url>
    <loc>${BASE_URL}/guides/${guide.slug}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });

  // Add Itineraries
  itineraries?.forEach(itinerary => {
    sitemap += `
  <url>
    <loc>${BASE_URL}/itineraries/${itinerary.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });

  sitemap += `
</urlset>`;

  const outputPath = path.join(process.cwd(), 'public', 'sitemap.xml');
  fs.writeFileSync(outputPath, sitemap);
  console.log(`Successfully generated sitemap.xml with ${guides?.length || 0} guides at ${outputPath}`);
}

generateSitemap().catch(err => {
  console.error('Error generating sitemap:', err);
  process.exit(1);
});
