import fs from 'fs'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)
const SITE_URL = 'https://futurehome.pk' // Change this to your production domain

async function generateSitemap() {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <priority>1.0</priority>
    <changefreq>daily</changefreq>
  </url>
  <url>
    <loc>${SITE_URL}/properties</loc>
    <priority>0.8</priority>
    <changefreq>daily</changefreq>
  </url>
  <url>
    <loc>${SITE_URL}/products</loc>
    <priority>0.8</priority>
    <changefreq>daily</changefreq>
  </url>
  <url>
    <loc>${SITE_URL}/solar-calculator</loc>
    <priority>0.9</priority>
    <changefreq>weekly</changefreq>
  </url>
  <url>
    <loc>${SITE_URL}/blog</loc>
    <priority>0.8</priority>
    <changefreq>weekly</changefreq>
  </url>
`

  // Fetch dynamic pages
  const { data: pages } = await supabase.from('cms_pages').select('slug').eq('is_published', true)
  if (pages) {
    for (const page of pages) {
      xml += `
  <url>
    <loc>${SITE_URL}/${page.slug}</loc>
    <priority>0.7</priority>
    <changefreq>weekly</changefreq>
  </url>`
    }
  }

  // Fetch dynamic blog posts
  const { data: posts } = await supabase.from('cms_posts').select('slug').eq('is_published', true)
  if (posts) {
    for (const post of posts) {
      xml += `
  <url>
    <loc>${SITE_URL}/blog/${post.slug}</loc>
    <priority>0.7</priority>
    <changefreq>weekly</changefreq>
  </url>`
    }
  }

  xml += '\n</urlset>'
  
  fs.writeFileSync('public/sitemap.xml', xml)
  console.log('✅ Sitemap generated successfully at public/sitemap.xml')
}

generateSitemap()
