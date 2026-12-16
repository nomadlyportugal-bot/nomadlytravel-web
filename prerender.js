/**
 * Nomadly SSG Prerender Script
 * 
 * Generates static HTML snapshots of public pages for search engine crawlers.
 * This ensures Googlebot sees fully rendered content instead of an empty <div id="root">.
 * 
 * Usage: node prerender.js (run after `vite build`)
 * Combined: npm run build:seo
 * 
 * Requirements: puppeteer (dev dependency)
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// All public routes that need to be prerendered for SEO
const ROUTES = [
  '/',
  '/campervans',
  '/campervans/algarve',
  '/campervans/lisbonne',
  '/campervans/porto',
  '/campervans/faro',
  '/campervans/lagos',
  '/location-entre-particuliers',
  '/location-camping-car-pas-cher',
  '/road-trip-portugal',
  '/itineraries',
  '/guides',
  '/faq',
  '/about',
  '/contact',
  '/pricing',
  '/become-owner',
  '/community',
  '/sales',
  '/terms',
  '/privacy',
  '/legal',
  '/cookies',
  '/kids',
  '/kids/coloriages',
  // Programmatic multilingual pages — PRIORITY KEYWORDS
  '/aluguel-de-autocaravana-algarve',
  '/aluguel-camping-car',
  '/van-camper-rental-boliqueime',
  '/camping-car-algarve',
  '/aluguel-de-autocaravana',
  '/rent-campervan-portugal',
  '/autocaravana-boliqueime',
  '/motorhome-rental-algarve',
  '/caravana-aluguel-algarve',
  '/aluguel-de-veiculos-recreativos',
  '/camping-car-ferias-algarve',
  // Secondary multilingual pages
  '/campervan-rental-algarve',
  '/motorhome-rental-portugal',
  '/wohnmobil-mieten-portugal',
  '/wohnmobil-mieten-algarve',
  '/alquiler-autocaravana-portugal',
  '/alquiler-autocaravana-algarve',
];

const DIST_DIR = path.join(__dirname, 'dist');
const PORT = 4173; // Vite preview port

async function prerender() {
  console.log('\n🚀 Nomadly SEO Prerender — Starting...\n');

  // 1. Start a local preview server
  console.log('📦 Starting Vite preview server on port', PORT, '...');
  const server = require('child_process').spawn('npx', ['vite', 'preview', '--port', String(PORT)], {
    cwd: __dirname,
    stdio: 'pipe',
    shell: true,
  });

  // Wait for server to be ready
  await new Promise((resolve) => {
    server.stdout.on('data', (data) => {
      if (data.toString().includes('Local') || data.toString().includes('http')) {
        resolve();
      }
    });
    // Fallback timeout
    setTimeout(resolve, 5000);
  });

  console.log('✅ Preview server ready\n');

  // 2. Launch Puppeteer
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  let successCount = 0;
  let errorCount = 0;

  for (const route of ROUTES) {
    try {
      const page = await browser.newPage();

      // Intercept unnecessary requests for speed
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const type = req.resourceType();
        // Block images, fonts, media for faster rendering
        if (['image', 'font', 'media'].includes(type)) {
          req.abort();
        } else {
          req.continue();
        }
      });

      const url = `http://localhost:${PORT}${route}`;
      console.log(`  📄 Rendering: ${route}`);

      await page.goto(url, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });

      // Wait a bit more for React to fully hydrate
      await page.waitForTimeout(2000);

      // Get the fully rendered HTML
      const html = await page.content();

      // Determine output path
      let outputPath;
      if (route === '/') {
        outputPath = path.join(DIST_DIR, 'index.html');
      } else {
        // Create directory structure: /campervans/algarve -> dist/campervans/algarve/index.html
        const dir = path.join(DIST_DIR, route);
        fs.mkdirSync(dir, { recursive: true });
        outputPath = path.join(dir, 'index.html');
      }

      fs.writeFileSync(outputPath, html, 'utf-8');
      successCount++;
      console.log(`     ✅ Saved: ${outputPath.replace(DIST_DIR, 'dist')}`);

      await page.close();
    } catch (error) {
      errorCount++;
      console.error(`     ❌ Error rendering ${route}:`, error.message);
    }
  }

  await browser.close();
  server.kill();

  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ Prerender complete: ${successCount} pages rendered, ${errorCount} errors`);
  console.log(`${'='.repeat(50)}\n`);

  if (errorCount > 0) {
    process.exit(1);
  }
}

prerender().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
