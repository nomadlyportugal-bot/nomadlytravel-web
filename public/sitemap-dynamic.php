<?php
header('Content-Type: application/xml; charset=utf-8');

$sitemapUrl = "https://wmhmqxevbkdzvujauonr.supabase.co/functions/v1/generate-sitemap";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $sitemapUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$output = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    echo $output;
} else {
    // Fallback if dynamic sitemap fails
    readfile('sitemap.xml');
}
?>
